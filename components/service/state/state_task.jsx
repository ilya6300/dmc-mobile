import { makeAutoObservable, runInAction } from 'mobx';
import apiRequest from '../api/api.request';
import state_aggregation from './state_aggregation';

class taskStatus {
  constructor() {
    makeAutoObservable(this);
  }

  counts_task = null;
  counts_task_id = null;
  task_status = ''; // Статус задания, весь список статусов в файле state_status.jsx

  createStructureCounts = async taskid => {
    try {
      state_aggregation.updateItemAggregationCollection('task', taskid);
      const res = await apiRequest.getTask(taskid);
      if (!res) {
        runInAction(() => {
          this.counts_task = [];
          this.counts_task_id = null;
        });
        return;
      }

      const result = [];
      if (res.count) {
        result.push({
          name: 'КМ',
          count: res.count.defects ?? 0,
        });
      }
      if (res.aggregates && res.dimensions) {
        Object.keys(res.aggregates)
          .sort((a, b) => Number(a) - Number(b))
          .forEach(key => {
            const dimension = res.dimensions[key];
            const countData = res.aggregates[key];
            if (dimension) {
              result.push({
                name: dimension.name,
                count: countData.defects ?? 0,
              });
            }
          });
      }

      runInAction(() => {
        this.counts_task = result;
        this.counts_task_id = Number(res.taskid ?? taskid);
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
