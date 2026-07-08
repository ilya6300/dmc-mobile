import { makeAutoObservable, runInAction } from 'mobx';
import apiRequest from '../api/api.request';
import state_aggregation from './state_aggregation';
import async_state from './async_state';

class taskStatus {
  constructor() {
    makeAutoObservable(this);
  }

  counts_task = null;
  task_status = ''; // Статус задания, весь список статусов в файле state_status.jsx

  createStructureCounts = async taskid => {
    try {
      console.log('createStructureCounts 0');
      state_aggregation.updateItemAggregationCollection('task', taskid);
      const res = await apiRequest.getTask(taskid);
      console.log('createStructureCounts 00', res);
      if (!res) {
        runInAction(() => {
          this.counts_task = [];
        });
        return;
      }

      const result = [];
      console.log('!createStructureCounts 1');
      // Шаг 1 — Основной счётчик (КМ) — берём только defects
      if (res.count) {
        result.push({
          name: 'КМ',
          count: res.count.defects ?? 0,
        });
      }
      console.log('!createStructureCounts 2');

      // Шаг 2 — Агрегаты — берём только defects из каждого агрегата
      if (res.aggregates && res.dimensions) {
        Object.entries(res.aggregates).forEach(([key, countData]) => {
          const dimension = res.dimensions[key];
          if (dimension) {
            result.push({
              name: dimension.name,
              count: countData.defects ?? 0,
            });
          }
        });
      }
      console.log('!createStructureCounts 3');
      runInAction(() => {
        this.counts_task = result;
      });
    } catch (e) {
      console.error('!createStructureCounts err', e);
      runInAction(() => {
        this.counts_task = [];
      });
    }
  };

  setParameters = (name, value) => {
    this[name] = value;
  };
}

export default new taskStatus();
