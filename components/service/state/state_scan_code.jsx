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
  /** Сколько символов срезать с начала (1 — FNC1, 3 — AIM ]d2) */
  leader_remove_len = 0;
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

  hasGs1AimD2Prefix = value => {
    const str = String(value ?? '');
    return str.length >= 3 && str.substring(0, 3).toLowerCase() === ']d2';
  };

  /** AIM Code ID ] + 2 символа (]d2, ]e0, ]x0 …) — срезать всегда; fnc1 только для ]d2 */
  aimCodeIdPrefixLength = value => {
    const str = String(value ?? '');
    if (str.length < 3 || str[0] !== ']') {
      return 0;
    }
    const c1 = str[1];
    const c2 = str[2];
    if (!/[A-Za-z0-9]/.test(c1) || !/[A-Za-z0-9]/.test(c2)) {
      return 0;
    }
    return 3;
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
          this.leader_remove_len = 1;
          this.fnc1 = true;
          return true;
        } else {
          this.leader_remove = false;
          this.leader_remove_len = 0;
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

        const aimD2InValue = this.hasGs1AimD2Prefix(data.value);
        const aimD2InMeta =
          typeof data?.data === 'string' &&
          data.data.toLowerCase().includes(']d2');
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

        if (leaderHidenSymbol(fnc1) || aimD2InValue || aimD2InMeta) {
          this.fnc1 = true;
          if (aimD2InValue) {
            this.leader_remove = true;
            this.leader_remove_len = 3;
          } else if (leaderHidenSymbol(fnc1)) {
            this.leader_remove = true;
            this.leader_remove_len = 1;
          } else {
            this.leader_remove = false;
            this.leader_remove_len = 0;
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
    this.leader_remove_len = 0;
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
    let scanValue = String(value);
    this.checkFNC1(data);
    const aimLenFallback = this.aimCodeIdPrefixLength(scanValue);
    if (aimLenFallback === 3) {
      const aimPrefix = scanValue.substring(0, 3);
      scanValue = scanValue.substring(3);
      this.leader_remove = false;
      this.leader_remove_len = 0;
      if (aimPrefix.toLowerCase() === ']d2') {
        this.fnc1 = true;
      }
      console.log('Срезан AIM-префикс', aimPrefix);
    }
    state.setParameters('dm', scanValue);
    // Если есть лидирующий скрытый символ, то мы его срезаем
    if (
      this.leader_remove &&
      this.leader_remove_len > 0 &&
      String(scanValue.match(/^./)) !== '0'
    ) {
      const removed = String(scanValue).substring(0, this.leader_remove_len);
      console.log('Срезан лидирующий префикс', removed);
      dm_id_fnc1 = String(scanValue).substring(this.leader_remove_len);
    } else {
      dm_id_fnc1 = String(scanValue);
    }
    const codeWithoutLeadingGs = dm_id_fnc1.replace(/^/, '');
    const tailMatch = codeWithoutLeadingGs.match(state.reg_x_tail);
    const tailStart =
      tailMatch && tailMatch.index !== undefined ? tailMatch.index : -1;
    const tail =
      tailStart === -1 ? 'null' : codeWithoutLeadingGs.slice(tailStart);
    dm_id =
      tailStart === -1
        ? codeWithoutLeadingGs
        : codeWithoutLeadingGs.slice(0, tailStart);
    this.setParametrs(
      'scan_dm',
      `${dm_id}${
        tail !== null || tail !== undefined || tail !== 'null' ? tail : ''
      }`.replace(/null$/, ''),
    );
    return {
      dm: this.checkSSCC(dm_id),
      tail: tail,
      all_dm: scanValue,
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

    const checkGS =
      state_aggregation.aggregationCollection.aggr_dm.includes('');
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
    const validateTail = String(code.tail.match(state.reg_x_tail));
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
