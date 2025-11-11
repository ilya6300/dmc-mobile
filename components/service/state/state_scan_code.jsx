import { error, tasksGreen } from '../../../style/var_style';
import state from './state';
import state_aggregation from './state_aggregation';
import state_debug from './state_debug';

class stateScanCode {
  scan_dm = '';
  this_lvl = false;

  setParametrs = (name, value) => {
    this[name] = value;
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

  // Основная функция сканирования
  scaningCode = value => {
    let dm_id;
    let dm_id_fnc1;
    const tail = String(value.match(/.*/));
    state.setParameters('dm', value);
    const fnc1 = String(value).match(/^./);
    if (
      String(fnc1).charCodeAt(0) === 29 ||
      String(fnc1).charCodeAt(0) === 232
    ) {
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
    console.log(`Отсканирован код - ${value}`);
    this.setParametrs(
      'scan_dm',
      `${dm_id}${
        tail !== null || tail !== undefined || tail !== 'null' ? tail : ''
      }`,
    );
    return { dm: this.checkSSCC(dm_id), tail: tail, all_dm: value };
  };

  // контрольное окно печати
  completePrinting = aggr_id => {
    let chekLiderHiddenSimbol = false;
    if (
      /^''/.test(aggr_id.dm) ||
      /^'ё'/.test(aggr_id.dm) ||
      String(aggr_id.dm).charCodeAt(0) === 29 ||
      String(aggr_id.dm).charCodeAt(0) === 232
    ) {
      chekLiderHiddenSimbol = true;
    }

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
}
export default new stateScanCode();
