import { makeAutoObservable, runInAction } from 'mobx';
import apiRequest from '../api/api.request';
import state_aggregation from './state_aggregation';
import async_state from './async_state';

class taskStatus {
  constructor() {
    makeAutoObservable(this);
  }

  counts_task = null;
  counts_task_id = null;
  task_status = ''; // Статус задания, весь список статусов в файле state_status.jsx
  /** Кэш dimensions для подписей счётчиков (без повторного getTask при poll) */
  counts_dimensions_cache = null;

  resolveCountLevelName = (level, dimensions) => {
    const key = String(level);
    const dimName = dimensions?.[key]?.name;
    if (Number(level) === 0) {
      return dimName ?? 'КМ';
    }
    return dimName ?? `Уровень ${level}`;
  };

  getDimensionsForCounts = taskid => {
    const agg = state_aggregation.aggregationCollection;
    if (Number(agg.task) === Number(taskid) && agg.dimensions) {
      this.counts_dimensions_cache = {
        taskid: Number(taskid),
        dimensions: agg.dimensions,
      };
      return agg.dimensions;
    }
    if (
      this.counts_dimensions_cache &&
      Number(this.counts_dimensions_cache.taskid) === Number(taskid)
    ) {
      return this.counts_dimensions_cache.dimensions;
    }
    return null;
  };

  createStructureCounts = async taskid => {
    try {
      state_aggregation.updateItemAggregationCollection('task', taskid);
      const aggrData = await apiRequest.getTaskAggrCountDataList(taskid);
      const levels = aggrData?.response;
      if (!levels?.length) {
        runInAction(() => {
          this.counts_task = [];
          this.counts_task_id = null;
        });
        return;
      }

      const responseTaskId =
        levels[0]?.taskid != null ? levels[0].taskid : taskid;

      const dimensions = this.getDimensionsForCounts(taskid);
      const result = [...levels]
        .sort((a, b) => Number(a.level) - Number(b.level))
        .map(item => ({
          name: this.resolveCountLevelName(item.level, dimensions),
          count: item.defects ?? 0,
        }));

      runInAction(() => {
        this.counts_task = result;
        this.counts_task_id = Number(responseTaskId);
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
