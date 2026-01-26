import { makeAutoObservable } from 'mobx';
import { error, tasksGreen } from '../../../style/var_style';
import apiRequest from '../api/api.request';
import async_state from './async_state';
import state from './state';
import state_aggregation from './state_aggregation';
import state_debug from './state_debug';

class stateScanCode {
  constructor() {
    makeAutoObservable(this);
  }

  scan_dm = '';
  this_lvl = false;
  fnc1 = false;
  type_tipografiya = {
    type_code: '',
  };

  setParametrs = (name, value) => {
    this[name] = value;
  };

  setParametrsTypeTipografiya = (name, value) => {
    this.type_tipografiya[name] = value;
  };

  // Добавление лидирующих нулей для SSCC
  checkSSCC = value => {
    // if (/^\d{18}$/.test(value)) {
    // return `00${value}`;
    // } else {
    return value;
    // }
  };

  checkSsccOr = value => {
    if (/^\d{18}$/.test(value)) {
      return `00${value}`;
    }
    if (/^00\d{18}$/.test(value)) {
      return value.replace(/^00/g, '');
    }
  };

  // Проверяем fnc1
  checkFNC1 = value => {
    const fnc1 = String(value).match(/^./);
    if (
      /''/.test(fnc1) ||
      /'ё'/.test(fnc1) ||
      String(fnc1).charCodeAt(0) === 29 ||
      String(fnc1).charCodeAt(0) === 232
    ) {
      this.fnc1 = true;
      return true;
    } else {
      this.fnc1 = false;
      return false;
    }
  };

  // Основная функция сканирования
  scaningCode = value => {
    console.log(`Отсканирован код - ${value}`);
    let dm_id;
    let dm_id_fnc1;
    const tail = String(value.replace(/^/g, '').match(/.*/));
    state.setParameters('dm', value);
    // Если fnc1 есть, то мы его срезаем
    if (this.checkFNC1(value)) {
      dm_id_fnc1 = String(value).replace(/^./, '');
    } else {
      dm_id_fnc1 = String(value);
    }
    dm_id = dm_id_fnc1.replace(/(93.*)|(91.*)|(92.*)/g, '');
    // state_debug.addRowDebugAction(
    //   `Отсканирован код - `,
    //   `${value.replace(//gm, '\u001d')}`,
    //   tasksGreen,
    // );
    console.log('scan_dm', dm_id, tail);
    this.setParametrs(
      'scan_dm',
      `${dm_id}${
        tail !== null || tail !== undefined || tail !== 'null' ? tail : ''
      }`.replace(/null$/, ''),
    );
    return {
      dm: this.checkSSCC(dm_id),
      tail: tail,
      all_dm: value,
      fnc1: this.fnc1,
    };
  };

  // контрольное окно печати
  completePrinting = async (aggr_id, lvl) => {
    console.log('контрольное окно печати', aggr_id);
    let result;
    if (!async_state.aggr_tipografiya) {
      result = await this.controlScreenAggregate(aggr_id);
    } else {
      result = await this.controlScreenAggregateTipografiya(aggr_id, lvl);
    }
    console.log('!controlScreenAggregateTipografiya 3 result', result);
    return result;
  };

  controlScreenAggregate = aggr_id => {
    const chekLiderHiddenSimbol = this.checkFNC1(aggr_id.dm);
    // if (
    //   /^''/.test(aggr_id.dm) ||
    //   /^'ё'/.test(aggr_id.dm) ||
    //   String(aggr_id.dm).charCodeAt(0) === 29 ||
    //   String(aggr_id.dm).charCodeAt(0) === 232
    // ) {
    //   chekLiderHiddenSimbol = true;
    // }

    const checkGS =
      state_aggregation.aggregationCollection.aggr_dm.includes(``);
    if (
      (chekLiderHiddenSimbol ? aggr_id.dm.replace(/^./, '') : aggr_id.dm) !==
        state_aggregation.aggregationCollection.aggr_dm &&
      (chekLiderHiddenSimbol ? aggr_id.dm.replace(/^./, '') : aggr_id.dm) !==
        `00${state_aggregation.aggregationCollection.aggr_dm}` &&
      !checkGS
    ) {
      console.error(
        `Контрольное окно печати`,
        `Отсканировано - ${aggr_id.dm}, напечатно - ${state_aggregation.aggregationCollection.aggr_dm}`,
      );
      state_debug.addRowDebugAction(
        `Контрольное окно печати`,
        `Отсканировано - ${aggr_id.dm}, напечатно - ${state_aggregation.aggregationCollection.aggr_dm}`,
        error,
      );
      return state.visibleMessageServer(
        true,
        'Отсканирован неверный код. Для продолжения отсканируйте КМ текущего набора. Если КМ не распечатан или потерян, распечатайте повторно',
      );
    }
    if (
      (chekLiderHiddenSimbol
        ? `${aggr_id.dm.replace(/^./, '')}`
        : `${aggr_id.dm}${aggr_id.tail}`) !==
        state_aggregation.aggregationCollection.aggr_dm &&
      checkGS
    ) {
      console.log(
        ' ${aggr_id.dm}${aggr_id.tail}',
        ` ${aggr_id.dm}${aggr_id.tail}`,
        aggr_id,
        aggr_id.dm,
        aggr_id.tail,
      );
      console.error(
        `Контрольное окно печати c gs`,
        `Отсканировано - ${aggr_id.dm}${aggr_id.tail}, напечатно - ${state_aggregation.aggregationCollection.aggr_dm}`,
      );
      // state_debug.addRowDebugAction(
      //   `Контрольное окно печати c gs`,
      //   `Отсканировано - ${aggr_id.dm}${aggr_id.tail}, напечатно - ${state_aggregation.aggregationCollection.aggr_dm}`,
      //   error,
      // );
      return state.visibleMessageServer(
        true,
        'Отсканирован неверный код. Для продолжения отсканируйте КМ текущего набора. Если КМ не распечатан или потерян, распечатайте повторно',
      );
    }
    console.log('Контрольное окно печати', 'Отсканирован верный код');
    return { status: 200 };
  };

  controlScreenAggregateTipografiya = async (aggr_id, lvl) => {
    // this.setParametrsTypeTipografiya('exists_aggr', false); // ????

    // const regDM = new RegExp(
    //   `01${state_aggregation.aggregationCollection.gtin}.*.*`,
    // );
    const res = await apiRequest.getAggregationID(aggr_id.dm);
    // есть в БД
    console.log('controlScreenAggregateTipografiya lvl', lvl);
    if (res) {
      if (res.status > 20) {
        state.visibleMessageServer(
          false,
          `Агрегат - ${res.unit_id} уже верифицирован.`,
        );
        return;
      }
      const l = await state_aggregation.getLineID(lvl);
      console.log('controlScreenAggregateTipografiya l', l);
      if (l) {
        const typeCodeAggregate = await state_aggregation.getTypeCodeAggregate(
          l.lineID,
          lvl,
        );
        state_aggregation.getDimensions(state_aggregation.tasks);
        // return typeCodeAggregate;
        console.log('controlScreenAggregateTipografiya 2', typeCodeAggregate);
        if (typeCodeAggregate === 99) {
          // кигу
          const regKigu = new RegExp(
            `${state_aggregation.structure_list_aggregation['0'].gtin}`,
          );
          if (!regKigu.test(aggr_id.dm)) {
            console.error(
              `Включен режим генерации кодов линии - генератор кигу, но в отсканированном коде отсутвтует gtin кигу`,
            );
            state.visibleMessageServer(
              false,
              `Включен режим генерации кодов линии - генератор кигу, но в отсканированном коде отсутвтует gtin кигу`,
            );
            return;
          }
          // state_aggregation.tasks.dimensions[0]
        }
      }
    }
    // if (regDM.test(aggr_id.dm) && aggr_id.dm.length < 18) {
    if (aggr_id.dm.length < 18) {
      console.error(
        `Контрольное окно печати с типографскими кодами агрегата. Ошибка!`,
        `Отсканированый код - ${aggr_id.dm}. Не соответствует формату кода агрегации.`,
      );
      state.visibleMessageServer(
        false,
        `Отсканированый код - ${aggr_id.dm}. Не соответствует формату кода агрегации.`,
      );
      return false;
    }

    if (
      this.type_tipografiya.type_code !== '' &&
      this.type_tipografiya.type_code.length !== aggr_id.dm.length
    ) {
      console.error(
        `Контрольное окно печати с типографскими кодами агрегата. Ошибка!`,
        `Отсканированый код - ${aggr_id.dm}. Не соответствует формату ранее отсканированного кода - ${this.type_tipografiya.type_code}.`,
      );
      state.visibleMessageServer(
        false,
        `Отсканированый код - ${aggr_id.dm}. Не соответствует формату ранее отсканированного кода - ${this.type_tipografiya.type_code}.`,
      );
      return false;
    }
    console.log(
      `Контрольное окно печати с типографскими кодами агрегата. Отсканированый код - ${aggr_id.dm}.`,
    );
    if (this.type_tipografiya.type_code === '') {
      this.setParametrsTypeTipografiya(
        'type_code',
        // this.scan_dm.replace(`.*`, ''),
        aggr_id.dm,
      );
    }

    // state_aggregation.setCompleteSizeAggregation(lvl);
    // console.log(
    //   'nextAggregationFunc 4',
    //   state_aggregation.structure_list_aggregation[lvl].verified,
    // );
    return { status: 200 };
  };
}
export default new stateScanCode();
