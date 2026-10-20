import { makeAutoObservable, toJS, runInAction } from 'mobx';
import state_debug from './state_debug';
import apiRequest from '../api/api.request';
import audio_state from './audio_state';
import state_aggregation from './state_aggregation';
import { runParallelBuildAfterUnit } from '../../agregation/parallelBuildAfterUnit';
import state from './state';
import async_state from './async_state';
import { error } from '../../../style/var_style';

function moveGtinToFront(setArray, gtin) {
  const matched = setArray.find(s => s.gtin === gtin);
  if (!matched) {
    return [...setArray];
  }
  return [matched, ...setArray.filter(s => s.gtin !== gtin)];
}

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
    this.setCollection = { ...this.setCollection, counter: count };
  };

  assemblyStructure = async obj => {
    try {
      this.resetCollection();
      if (obj.aggregates.length !== 0) {
        console.log('Счётчики наборов задания -', obj.taskid, obj.aggregates);
        const res = await apiRequest.getSetCount(obj.product.gtin);
        if (res) {
          const set = res.map(s => ({
            gtin: s.gtin,
            amount: s.amount,
            name: s.name,
            data: [],
            collected: false,
          }));
          runInAction(() => {
            this.setCollection = {
              ...this.setCollection,
              gtin: obj.product.gtin,
              name: obj.product.name,
              task: obj.taskid,
              size: obj.amount,
              set: set,
              counter: obj.aggregates['0'].verified,
            };
          });
        }
        state_aggregation.setTaskID(obj.taskid, 0);
      } else {
        return state.visibleMessageServer(
          true,
          'Некорректно создано задание! Не удалось получить состав набора! Проверьте правильность создания заказа.',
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
      const backendWeight = Number(data.weight);
      const hasBackendWeight =
        data.weight !== undefined &&
        data.weight !== null &&
        data.weight !== '' &&
        Number.isInteger(backendWeight) &&
        backendWeight >= 0;
      const hasTail = data.tail && data.tail !== 'null';
      const setData = { dm: data._dm };
      if (hasTail) {
        setData.tail = data.tail;
      }
      if (hasBackendWeight) {
        setData.weight = backendWeight;
      }
      const updatedSet = this.setCollection.set.map(s => {
        if (s.gtin === data.gtin) {
          const updatedData = [...s.data, setData];
          const newCollected = updatedData.length === s.amount;
          return {
            ...s,
            data: updatedData,
            collected: newCollected,
          };
        }
        return s;
      });
      const reorderedSet = moveGtinToFront(updatedSet, data.gtin);
      runInAction(() => {
        this.setCollection = { ...this.setCollection, set: reorderedSet };
      });
      audio_state.soundSeccess();
      const aggregationItem = { dm: data._dm, new: true, check: true };
      if (hasBackendWeight) {
        aggregationItem.weight = backendWeight;
      }
      if (hasTail) {
        state_aggregation.addDMGroup(aggregationItem, data.tail);
      } else {
        state_aggregation.addDMGroup(aggregationItem);
      }
      const checkCollected = this.checkSetCollected();
      if (checkCollected) {
        this.printingSet();
      }
      return true;
    } catch (e) {
      console.error(e);
    } finally {
      state.setParameters('scan_allowed', true);
    }
  };

  addCheakGroup = async dmID => {
    let matchedGtin = null;
    const updatedSet = this.setCollection.set.map(s => {
      const gtin = new RegExp(s.gtin);
      if (gtin.test(dmID.dm)) {
        const gtinID = this.setCollection.set.find(obj => obj.gtin === s.gtin);
        if (gtinID) {
          matchedGtin = s.gtin;
          return { ...s, data: [...s.data, { dm: dmID.dm }] };
        }
      }
      return s;
    });
    const reorderedSet = matchedGtin
      ? moveGtinToFront(updatedSet, matchedGtin)
      : updatedSet;
    runInAction(() => {
      this.setCollection = { ...this.setCollection, set: reorderedSet };
    });
    await state_aggregation.editDMGroup(dmID);
  };

  clearSet = () => {
    const updatedSet = this.setCollection.set.map(s => ({
      ...s,
      data: [],
      collected: false,
    }));
    this.setCollection = { ...this.setCollection, set: updatedSet };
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
  updateSetCollection = () => {
    this.setCollection = { ...this.setCollection };
  };
  updateKeySetCollection = (key, value) => {
    runInAction(() => {
      this.setCollection[key] = value;
    });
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
        if (state_aggregation.isParallelBuildActive()) {
          await runParallelBuildAfterUnit({ setsPayload: { type: 'sets' } });
        } else {
          const res = await state_aggregation.nextAggregation(
            state_aggregation.aggregationCollection.level,
            { type: 'sets' },
          );
          if (res) {
            this.clearSet();
          }
        }
      }
      return true;
    } catch (e) {
      console.error(e);
    }
  };

  removeDM = e => {
    try {
      const updatedSet = this.setCollection.set.map(s => ({
        ...s,
        data: s.data.filter(r => r.dm !== e),
      }));
      runInAction(() => {
        this.setCollection = { ...this.setCollection, set: updatedSet };
      });
      return true;
    } catch (e) {
      console.error(e);
      return false;
    }
  };

  assemblyGroup = async dm_id => {
    const res = await apiRequest.getAggregateList(dm_id);
    if (res) {
      res.map(_dm => {
        const item = { dm: _dm.dm, check: false, new: false };
        const backendWeight = Number(_dm.weight);
        if (
          _dm.weight !== undefined &&
          _dm.weight !== null &&
          _dm.weight !== '' &&
          Number.isInteger(backendWeight) &&
          backendWeight >= 0
        ) {
          item.weight = backendWeight;
        }
        state_aggregation.addDMGroup(item);
      });
    }
  };
}
export default new stateSets();
