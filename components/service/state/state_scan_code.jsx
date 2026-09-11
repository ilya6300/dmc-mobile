import { makeAutoObservable } from 'mobx';
import { error } from '../../../style/var_style';
import apiRequest from '../api/api.request';
import async_state from './async_state';
import state from './state';
import state_aggregation from './state_aggregation';
import state_debug from './state_debug';
import state_status from './state_status';

class stateScanCode {
  constructor() {
    makeAutoObservable(this);
  }

  scan_dm = '';
  this_lvl = false;
  fnc1 = false;
  leader_remove = false;
  type_tipografiya = {};

  setParametrs = (name, value) => {
    this[name] = value;
  };

  setParametrsTypeTipografiya = (lvl, value) => {
    this.type_tipografiya[lvl] = {};
    this.type_tipografiya[lvl].type_code = value;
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
    if (state_aggregation.reg_x_sscc18.test(value)) {
      return `00${value}`;
    }
    if (state_aggregation.reg_x_sscc20.test(value)) {
      return value.replace(/^00/g, '');
    }
  };

  // Проверяем fnc1
  checkFNC1 = data => {
    try {
      // Логика для смартфона
      if (!state.device_tsd) {
        const fnc1 = String(data.match(/^./));
        if (
          //.test(fnc1) ||
          /ё/.test(fnc1) ||
          /\x1D/.test(fnc1) ||
          String(fnc1).charCodeAt(0) === 29 ||
          String(fnc1).charCodeAt(0) === 232
        ) {
          this.leader_remove = true;
          this.fnc1 = true;
          return true;
        } else {
          this.leader_remove = false;
          return false;
        }
      }

      // Логика для ТСД
      if (state.device_tsd) {
        // Натив уже вытащил ведущий FNC1 и срезал его из value
        if (data?.fnc1 === true) {
          this.fnc1 = true;
          this.leader_remove = false;
          return true;
        }
        const fnc1 = String(data.value).match(/^./);

        let fnc1Value;
        if (data?.data) {
          fnc1Value = data?.data.toLowerCase().includes('gs1 ');
        }
        const leaderHidenSymbol = symbol => {
          if (
            /''/.test(symbol) ||
            /'ё'/.test(symbol) ||
            /\x1D/.test(fnc1) ||
            String(symbol).charCodeAt(0) === 29 ||
            String(symbol).charCodeAt(0) === 232
          ) {
            return true;
          } else {
            return false;
          }
        };

        if (leaderHidenSymbol(fnc1) || fnc1Value) {
          this.fnc1 = true;
          // Проверка на то, нужно ли срезать лидирующий символ
          if (leaderHidenSymbol(fnc1)) {
            this.leader_remove = true;
          } else {
            this.leader_remove = false;
          }
          return true;
        } else {
          this.fnc1 = false;
          return false;
        }
      }
    } catch (e) {
      console.error(e);
    }
  };

  // Основная функция сканирования
  scaningCode = data => {
    // Сбрасываем статус ошибки отсканированного кода
    state_status.setParametersStatusCode(false);
    // Сбрасываем fnc1
    this.fnc1 = false;
    this.leader_remove = false;
    let value;
    // Логика для ТСД
    if (data?.value !== undefined) {
      value = data.value;
      // С телефона
    } else {
      // Меняем устройство на смартфон
      if (state.device_tsd) {
        state.setParameters('device_tsd', false);
      }
      value = data;
    }
    console.log(`Отсканирован код - ${value}`);
    let dm_id;
    let dm_id_fnc1;
    const tail = String(value.replace(/^/g, '').match(state.reg_x_tail));
    state.setParameters('dm', value);
    this.checkFNC1(data);
    // Если есть лидирующий скрытый символ, то мы его срезаем
    if (this.leader_remove && String(value.match(/^./)) !== '0') {
      console.log('Срезан лидирующий символ', String(value.match(/^./)));
      dm_id_fnc1 = String(value).replace(/^./, '');
    } else {
      dm_id_fnc1 = String(value);
    }
    dm_id = dm_id_fnc1.replace(state.reg_x_tail, '');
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
    let result;

    // const lifeCode = await state.checkLifeCode(state_aggregation.all_product, aggr_id.emission_date);
    if (!async_state.aggr_tipografiya) {
      result = await this.controlScreenAggregate(aggr_id);
    } else {
      result = await this.controlScreenAggregateTipografiya(aggr_id, lvl);
    }
    state.setScanAllowed(true);
    return result;
  };

  controlScreenAggregate = async aggr_id => {

    // const checkGS =
    //   state_aggregation.aggregationCollection.aggr_dm.includes(``);
    const checkGS = state.reg_x_tail.test(
      state_aggregation.aggregationCollection.aggr_dm,
    );
    if (
      aggr_id.dm !== state_aggregation.aggregationCollection.aggr_dm &&
      `00${aggr_id.dm}` !== state_aggregation.aggregationCollection.aggr_dm &&
      aggr_id.dm !== `00${state_aggregation.aggregationCollection.aggr_dm}` &&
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
      // (this.leader_remove
      //   ? `${aggr_id.dm.replace(/^./, '')}`
      //   : `${aggr_id.dm}${aggr_id.tail}`) !==
      //   state_aggregation.aggregationCollection.aggr_dm &&
      // checkGS
      `${aggr_id.dm}${aggr_id.tail}` !==
        state_aggregation.aggregationCollection.aggr_dm &&
      checkGS
    ) {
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

  checkDmCode = code => {
    const validateDM = String(code.dm.match(/^01\d{14}21.*/));
    const validateGTIN = String(code.dm.match(/^01\d{14}/)).replace(
      /^\d\d/,
      '',
    );
    const validateTail = String(code.tail.match(/.*/));
    const isDM =
      validateDM !== null &&
      validateDM !== 'null' &&
      validateGTIN !== null &&
      validateGTIN !== 'null' &&
      validateTail !== null &&
      validateTail !== 'null';
    return {
      dm: validateDM,
      gtin: validateGTIN,
      tail: validateTail,
      isDM: isDM,
    };
  };

  checkDmCodeTipografiya = async code => {
    // проверяем есть ли в БД
    //  проверяь по дате эмиссии и задание
    const resCode = await apiRequest.dmInfo(code.dm);
    const checkDM = this.checkDmCode(code);

    // Проверка на gtin
    if (
      (resCode && JSON.stringify(resCode) !== '{}') ||
      (checkDM.gtin === state_aggregation.aggregationCollection.gtin &&
        state_aggregation.aggregationCollection.type_product !== 'BUNDLE' &&
        code.tail !== 'null') ||
      (checkDM.gtin !== state_aggregation.aggregationCollection.gtin &&
        state_aggregation.aggregationCollection.type_product === 'BUNDLE' &&
        code.tail !== 'null')
    ) {
      state.visibleMessageServer(false, 'Найдено несоответствие по gtin');
      return true;
    }
  };

  controlScreenAggregateTipografiya = async (aggr_id, lvl) => {
    try {
      // проверяем не штучный ли это код
      const resCodeDM = await this.checkDmCodeTipografiya(aggr_id);
      if (resCodeDM) {
        return;
      }
      // проверяем есть ли в БД
      const res = await apiRequest.getAggregationID(aggr_id.dm);
      if (res) {
        // console.log(
        //   '!controlScreenAggregateTipografiya',
        //   res,
        //   state_aggregation.all_product,
        // );
        const lifeCode = await state.checkLifeCode(
          state_aggregation.all_product.pg_name,
          res.emission_date,
        );
        if (lifeCode === 'expired') {
          state.setScanAllowed(true);
          return state.visibleMessageServer(false, `Срок жизни кода истёк!`);
        }
        if (res.status > 20) {
          return state.visibleMessageServer(
            false,
            `Агрегат - ${res.unit_id} уже верифицирован.`,
          );
        }
        const l = await state_aggregation.getLineID(lvl);
        if (l) {
          const typeCodeAggregate =
            await state_aggregation.getTypeCodeAggregate(l.lineID, lvl);
          state_aggregation.getDimensions(state_aggregation.tasks);
          // return typeCodeAggregate;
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
          }
        }
      }
      if (aggr_id.dm.length < 18) {
        state.visibleMessageServer(
          false,
          `Отсканированый код - ${aggr_id.dm}. Не соответствует формату кода агрегации.`,
        );
        return false;
      }

      if (
        this.type_tipografiya[lvl]?.type_code !== '' &&
        this.type_tipografiya[lvl]?.type_code.length !== aggr_id.dm.length &&
        this.type_tipografiya[lvl]?.type_code
      ) {
        console.error(
          `Контрольное окно печати с типографскими кодами агрегата. Ошибка!`,
          `Отсканированый код - ${aggr_id.dm}. Не соответствует формату ранее отсканированного кода - ${this.type_tipografiya[lvl]?.type_code}.`,
        );
        state.visibleMessageServer(
          false,
          `Отсканированый код - ${aggr_id.dm}. Не соответствует формату ранее отсканированного кода - ${this.type_tipografiya[lvl]?.type_code}.`,
        );
        return false;
      }
      console.log(
        `Контрольное окно печати с типографскими кодами агрегата. Отсканированый код - ${aggr_id.dm}.`,
      );
      if (
        this.type_tipografiya[lvl]?.type_code === '' ||
        !this.type_tipografiya[lvl]?.type_code
      ) {
        this.setParametrsTypeTipografiya(
          lvl,
          // this.scan_dm.replace(`.*`, ''),
          aggr_id.dm,
        );
      }
      state_aggregation.aggregationCollection.aggr_dm = aggr_id.dm;
    } catch (e) {
      console.error('Не удалось обработать типографский код агрегата', e);
    }

    return { status: 200 };
  };
}
export default new stateScanCode();
