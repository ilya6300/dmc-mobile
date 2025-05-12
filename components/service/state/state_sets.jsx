import {makeAutoObservable, toJS} from 'mobx';
import state_debug from './state_debug';
import apiRequest from '../api/api.request';
import audio_state from './audio_state';
import state_aggregation from './state_aggregation';
import state from './state';
import async_state from './async_state';

class stateSets {
  constructor() {
    makeAutoObservable(this);
  }

  type_sets = '';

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
    const startTime = new Date();
    try {
      this.resetCollection();
      const res = await apiRequest.getSetCount(obj.product.gtin);
      const set = res.map(s => ({
        gtin: s.gtin,
        amount: s.amount,
        name: s.name,
        data: [],
        collected: false,
      }));
      this.setCollection = {
        ...this.setCollection,
        gtin: obj.product.gtin,
        name: obj.product.name,
        task: obj.taskid,
        size: obj.amount,
        set: set,
      };
      state_aggregation.setTaskID(obj.taskid, 0);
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

  addCountSet = data => {
    try {
      const gtinID = this.setCollection.set.find(obj => obj.gtin === data.gtin);
      console.log('addCountSet data', data);
      if (gtinID) {
        console.log('addCountSet gtinID', gtinID);
        gtinID.data = [...gtinID.data, {dm: data._dm}];
        audio_state.soundSeccess();
        state_aggregation.addDMGroup({dm: data._dm});
        if (gtinID.data.length === gtinID.amount) {
          gtinID.collected = true;
          const checkCollected = this.checkSetCollected();
          if (checkCollected) {
            this.printingSet();
          }
        }
      }
      console.log('addCountSet', JSON.stringify(this.setCollection));
      return true;
    } catch (e) {
      console.error(e);
    } finally {
      state.setParameters('scan_allowed', true);
    }
  };
  clearSet = () => {
    this.setCollection.set.map(s => {
      s.data = [];
      s.collected = false;
    });
  };
  checkSetCollected = () => {
    try {
      const noCollectedSet = this.setCollection.set.find(
        c => c.collected === false,
      );
      if (noCollectedSet) {
        return false;
      } else {
        return true;
      }
    } catch (e) {
      console.error(e);
    }
  };

  printingSet = async () => {
    try {
      state_aggregation.setParameters('modal_printer_flag', true);
      await state_aggregation.getInfoThisAggregate(this.setCollection.task);
      await state_aggregation.getLine();
      await state_aggregation.printCodeAggregation();
      console.log('Печать КИГУ набора');
      return true;
    } catch (e) {
      console.error(e);
    }
  };

  removeDM = async e => {
    console.log('removeDM');
    try {
      this.setCollection.set.map(s => {
        const dmID = s.data.find(dm => dm.dm === e);
        if (dmID) {
          s.data.filter(r => r !== e);
        }
      });
      console.log(e);
    } catch (e) {
      console.error(e);
    }
  };
}
export default new stateSets();
