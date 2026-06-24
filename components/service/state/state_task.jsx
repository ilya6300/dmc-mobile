import { makeAutoObservable, runInAction } from 'mobx';
import apiRequest from '../api/api.request';

class taskStatus {
  constructor() {
    makeAutoObservable(this);
  }

  counts_task = null;
  task_status = ''; // Статус задания, весь список статусов в файле state_status.jsx

  createStructureCounts = async taskid => {
    try {
      const res = await apiRequest.getTask(taskid);

      if (!res) {
        runInAction(() => {
          this.counts_task = [];
        });
        return;
      }

      const result = [];

      // Шаг 1 — Основной счётчик (КМ) — берём только defects
      if (res.count) {
        result.push({
          name: 'КМ',
          count: res.count.defects ?? 0,
        });
      }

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

      runInAction(() => {
        this.counts_task = result;
      });
      console.log('!this.counts_task', this.counts_task);
    } catch (e) {
      console.error('createStructureCounts', e);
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
