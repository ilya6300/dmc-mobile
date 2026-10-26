import { makeAutoObservable, runInAction } from 'mobx';
import apiRequest from '../api/api.request';
import state_aggregation from './state_aggregation';

const normalizeAggrCountItems = data => {
  if (Array.isArray(data)) {
    return data;
  }
  if (Array.isArray(data?.response)) {
    return data.response;
  }
  if (data != null && data.level != null && !Array.isArray(data)) {
    return [data];
  }
  return null;
};

const resolveDimensionName = (level, dimensions) => {
  const key = String(level);
  if (dimensions?.[key]?.name) {
    return dimensions[key].name;
  }
  const fromStructure = state_aggregation.structure_list_aggregation.find(
    item => Number(item.level) === Number(level),
  );
  if (fromStructure?.name) {
    return fromStructure.name;
  }
  return `Уровень ${level}`;
};

class taskStatus {
  constructor() {
    makeAutoObservable(this);
  }

  counts_task = null;
  counts_task_id = null;
  task_status = ''; // Статус задания, весь список статусов в файле state_status.jsx

  createStructureCounts = async taskid => {
    if (taskid == null || taskid === '' || Number(taskid) <= 0) {
      runInAction(() => {
        this.counts_task = [];
        this.counts_task_id = null;
      });
      return;
    }
    try {
      state_aggregation.updateItemAggregationCollection('task', taskid);
      const [countDM, aggrCountData, taskListRes] = await Promise.all([
        apiRequest.checkCountDM(taskid),
        apiRequest.getTaskAggrCountDataList(taskid),
        apiRequest.getAllTasksCreateAggregate(
          `?size=1&number=0&tasks=${encodeURIComponent(taskid)}`,
        ),
      ]);

      const taskCard = Array.isArray(taskListRes) ? taskListRes[0] : null;
      const dimensions =
        (Number(state_aggregation.aggregationCollection.task) ===
          Number(taskid) &&
          state_aggregation.aggregationCollection.dimensions) ||
        taskCard?.dimensions;

      const aggrItems = normalizeAggrCountItems(aggrCountData);
      const hasKm = countDM != null;
      const hasAggr = Array.isArray(aggrItems) && aggrItems.length > 0;

      if (!hasKm && !hasAggr) {
        runInAction(() => {
          this.counts_task = [];
          this.counts_task_id = null;
        });
        return;
      }

      const result = [];
      if (hasKm) {
        result.push({
          name: 'КМ',
          count: countDM.defects ?? 0,
        });
      }
      if (hasAggr) {
        aggrItems
          .slice()
          .sort((a, b) => Number(a.level) - Number(b.level))
          .forEach(item => {
            result.push({
              name: resolveDimensionName(item.level, dimensions),
              count: item.defects ?? 0,
            });
          });
      }

      runInAction(() => {
        this.counts_task = result;
        this.counts_task_id = Number(taskCard?.taskid ?? taskid);
      });
    } catch (e) {
      runInAction(() => {
        this.counts_task = [];
        this.counts_task_id = null;
      });
    }
  };

  setParameters = (name, value) => {
    this[name] = value;
  };
}

export default new taskStatus();
