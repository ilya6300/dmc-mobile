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
    const res = await apiRequest.crptStatus(dm_id);
    if (res) {
      this.crpt_status = res;
      console.log('getCrptStatus', dm_id, res);
    }
  };
}
export default new CrptApi();
