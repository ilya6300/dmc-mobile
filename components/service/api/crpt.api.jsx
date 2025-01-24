import {makeAutoObservable} from 'mobx';
import apiRequest from './api.request';

class CrptApi {
  constructor() {
    makeAutoObservable(this);
  }

  crpt_status = '';
  resetApi = async () => {
    this.crpt_status = '';
  };
  getCrptStatus = async dm_id => {
    this.crpt_status = await apiRequest.crptStatus(dm_id);
  };
}
export default new CrptApi();
