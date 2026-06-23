import { makeAutoObservable } from 'mobx';
import apiRequest from '../api/api.request';
class taskStatus {
  constructor() {
    makeAutoObservable(this);
  }

  counts_task = null;
  task_status = ''; // Статус задания, весь список статусов в файле state_status.jsx

  createStructureCounts = async taskid => {
    const res = await apiRequest.getTask(taskid);
    
  };

  setParameters = (name, value) => {
    this[name] = value;
  };
}
export default new taskStatus();
