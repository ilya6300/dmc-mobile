import { makeAutoObservable } from 'mobx';
class taskStatus {
  constructor() {
    makeAutoObservable(this);
  }

  task_status = ''; // Статус задания, весь список статусов в файле state_status.jsx

  setParameters = (name, value) => {
    this[name] = value;
  };
}
export default new taskStatus();
