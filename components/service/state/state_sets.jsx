import { makeAutoObservable, toJS } from 'mobx';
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
      set_dm: '',
    };
    state_aggregation.clearGroupAggregation();
  };

  incrementCounterSet = count => {
    this.setCollection.counter = count;
  };

  assemblyStructure = async obj => {
    // const startTime = new Date();
    try {
      this.resetCollection();
      if (obj.aggregates.length !== 0) {
        const res = await apiRequest.getSetCount(obj.product.gtin);
        if (res) {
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
            counter: obj.aggregates['0'].verified,
          };
        }
        // state_aggregation.setcompleteSizeAggregat(obj.aggregates['0'].verified);

        state_aggregation.setTaskID(obj.taskid, 0);
      } else {
        return state.visibleMessageServer(
          true,
          'Некорректно создано задание! Не удалось получить состав набора! Проверьте правильность создание заказа.',
        );
      }
    } catch (e) {
      console.error(e);
      state_debug.addRowDebugAction(
        `Ошибка сбора структуры набора`,
        `${e.message}`,
        error,
      );
    }
  };

  setParameters = (parametr, value) => {
    this[`${parametr}`] = value;
  };

  addCountSet = data => {
    try {
      const gtinID = this.setCollection.set.find(obj => obj.gtin === data.gtin);
      if (gtinID) {
        gtinID.data = [...gtinID.data, { dm: data._dm }];
        audio_state.soundSeccess();
        state_aggregation.addDMGroup({ dm: data._dm });
        if (gtinID.data.length === gtinID.amount) {
          gtinID.collected = true;
          const checkCollected = this.checkSetCollected();
          if (checkCollected) {
            this.printingSet();
          }
        }
      }
      return true;
    } catch (e) {
      console.error(e);
    } finally {
      state.setParameters('scan_allowed', true);
    }
  };

  addCheakGroup = async dmID => {
    this.setCollection.set.map(async s => {
      const gtin = new RegExp(s.gtin);
      if (gtin.test(dmID.dm)) {
        const gtinID = this.setCollection.set.find(obj => obj.gtin === s.gtin);
        if (gtinID) {
          gtinID.data = [...gtinID.data, { dm: dmID.dm }];
        }
      }
    });
    await state_aggregation.editDMGroup(dmID);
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
      if (async_state.control_print_sets && this.type_sets === 'new') {
        state_aggregation.setParameters('modal_printer_flag', true);
      }

      await state_aggregation.getInfoThisAggregate(this.setCollection.task);
      await state_aggregation.getLine(
        state_aggregation.aggregationCollection.level,
      );
      await state_aggregation.printCodeAggregation(
        state_aggregation.aggregationCollection.level,
      );
      if (!async_state.control_print_sets && this.type_sets === 'new') {
        const res = await state_aggregation.nextAggregation(
          state_aggregation.aggregationCollection.level,
          { type: 'sets' },
        );
        if (res) {
          this.clearSet();
        }
      }
      return true;
    } catch (e) {
      console.error(e);
    }
  };

  removeDM = async e => {
    try {
      this.setCollection.set.map(s => {
        const dmID = s.data.find(dm => dm.dm === e);
        if (dmID) {
          s.data.filter(r => r !== e);
        }
      });
    } catch (e) {
      console.error(e);
    }
  };

  assemblyGroup = async dm_id => {
    const res = await apiRequest.getAggregateList(dm_id);
    if (res) {
      res.map(_dm => {
        state_aggregation.addDMGroup({ dm: _dm.dm, check: false });
      });
    }
  };
}
export default new stateSets();
