import {makeAutoObservable, toJS} from 'mobx';
import state_debug from './state_debug';
import apiRequest from '../api/api.request';

class stateSets {
  constructor() {
    makeAutoObservable(this);
  }

  type_sets = '';
  modal_printer_flag = false;

  setCollection = {};

  resetCollection = () => {
    this.setCollection = {
      ...this.setCollection,
      gtin: null,
      name: '',
      set: null,
      counter: 0,
      task: null,
      size: 0,
    };
  };

  assemblyStructure = async obj => {
    this.resetCollection();
    const startTime = new Date();
    try {
      const res = await apiRequest.getSetCount(obj.product.gtin);
      const set = res.map(s => ({
        gtin: s.gtin,
        amount: s.amount,
        name: s.name,
        data: [],
      }));
      this.setCollection = {
        ...this.setCollection,
        gtin: obj.product.gtin,
        name: obj.product.name,
        task: obj.taskid,
        size: obj.amount,
        set: set,
      };
    } catch (e) {
      console.error(e);
      state_debug.addRowDebugAction(
        `Ошибка сбора структуры набора`,
        `${e.message}`,
        error,
      );
    } finally {
      await state_debug.addRowDebugTime(
        'Получение информации по набору',
        startTime,
        500,
      );
      console.log(toJS(this.setCollection));
    }
  };

  setParameters = (parametr, value) => {
    this[`${parametr}`] = value;
  };

  addCountSet = obj => {
    // this.setCollection.set = [...set, obj];
  };
}
export default new stateSets();
