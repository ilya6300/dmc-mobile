import { error, tasksGreen } from '../../style/var_style';
import apiRequest from '../service/api/api.request';
import async_state from '../service/state/async_state';
import state from '../service/state/state';
import state_aggregation from '../service/state/state_aggregation';
import state_debug from '../service/state/state_debug';
import state_status from '../service/state/state_status';

class checkDM {
  result = {
    _dm: null,
    error: null,
    isError: false,
    alienTask: false,
    status: 0,
  };
  updateResult = async message => {
    state.setScanAllowed(true);
    this.result.error = message;
    console.error(
      `Ошибка агрегации! ${state_aggregation.aggregationCollection.task}`,
      message,
    );
    state_debug.addRowDebugAction(
      `Ошибка агрегации! ${state_aggregation.aggregationCollection.task}`,
      message,
      error,
    );
    this.result.isError = true;
  };

  checkStatusCodeAddGroup = code => {
    if (
      state_aggregation.aggregationCollection.group?.length !== 0 &&
      state_aggregation.agregationLoading
    ) {
      if (
        code.status !== state_aggregation.aggregationCollection.group[0].status
      ) {
        return false;
      }
    }
    return true;
  };

  resetResultCheckDM = () => {
    this.result = {
      _dm: null,
      error: null,
      isError: false,
      alienTask: false,
    };
  };

  checkResultCodeDM = async (dm_id, boolean, data_code) => {
    // dm_id - строка кода, по которому делаем запрос.
    // boolean - для агрегации, true - режим агрегации изменение агрегата. boolean для штучных кодов, true - запрос на проверку типографских кодов, которые ещё не имеют статус 30
    // data_code - принимает готовый объект, чтобы не делать лишний запрос на сервер
    this.resetResultCheckDM();
    if (data_code && data_code !== null) {
      this.result._dm = data_code;
    } else {
      this.result._dm = await apiRequest.dmInfo(dm_id);
    }
    const code = this.result._dm;
    // Сериализация ТИПОГРАФИЯ
    if (!code && JSON.stringify(code) === '{}')
      return state_status.writeErrorCode(5, dm_id);
    if (state_aggregation.tasks.use_printed_dm && boolean) {
    } else {
      // Сериализация НЕ типография или типографский код уже имеет статус 30
      if (code.gtin !== state_aggregation.tasks.product.gtin) {
        return state_status.writeErrorCode(1, dm_id);
      }
      if (code.status === 50) {
        return state_status.writeErrorCode(7, dm_id);
      }
      if (code.status >= 30) {
        return state_status.writeErrorCode(11, dm_id);
      }
      const taskCheck = code?.taskid ? code?.taskid : code?.task;
      if (
        taskCheck !== state_aggregation.tasks.taskid &&
        !state_aggregation.tasks.use_printed_dm
      ) {
        return state_status.writeErrorCode(8, dm_id);
      }
    }
    state_status.setParametersStatusCode(false);
    // Не обработано
    // Для агрегации
  };

  checkResultCodeAggregate = async (dm_id, boolean, data_code) => {
    // dm_id - строка кода, по которому делаем запрос.
    // boolean - для агрегации, true - режим агрегации изменение агрегата. boolean для штучных кодов, true - запрос на проверку типографских кодов, которые ещё не имеют статус 30
    // data_code - принимает готовый объект, чтобы не делать лишний запрос на сервер

    try {
      state_aggregation.setParameters('status_scan_dm', 0);
      if (data_code) {
        this.result._dm = data_code;
      } else {
        this.result._dm = await apiRequest.dmInfo(dm_id);
        if (
          state_aggregation.type_aggretion !== 'new' &&
          this.result._dm !== undefined &&
          this.result._dm !== null &&
          JSON.stringify(this.result._dm) !== '{}' &&
          !state_aggregation.agregationLoading
        ) {
          return state_status.writeErrorCode(17, dm_id);
        }
        // Если КМ штучная не найдена
        if (
          this.result._dm === null ||
          JSON.stringify(this.result._dm) === '{}'
        ) {
          this.result._dm = await apiRequest.getAggregationID(dm_id);
          if (!this.result._dm || JSON.stringify(this.result._dm) === '{}') {
            return state_status.writeErrorCode(5, dm_id);
          }
        }
      }
      const code = this.result._dm;
      if (code.status < 30) {
        return state_status.writeErrorCode(22, '');
      }
      if (code.status === 50) {
        return state_status.writeErrorCode(7, '');
      }
      // Проверка на то, что в состав кода агрегата добавляются коды в одно и том же статусе

      if (!this.checkStatusCodeAddGroup(code)) {
        return state_status.writeErrorCode(21, '');
      }

      if (code?.unit_id) {
        code.dm = code.unit_id;
      } else {
        code.parent_id = code.aggregate;
      }
      state_aggregation.setParameters('status_scan_dm', code.status);
      const downLvl =
        state_aggregation.aggregationCollection.level - 1 < 0
          ? 0
          : state_aggregation.aggregationCollection.level - 1;
      //
      if (
        downLvl !== code.level &&
        code.level !== undefined &&
        state_aggregation.aggregationCollection.level > 0 &&
        state_aggregation.agregationLoading
      ) {
        return state_status.writeErrorCode(6, dm_id);
      }
      // Для сбора агрегации 0 уровня, чтобы не добавлялись агрегаты 0 уровня
      if (
        state_aggregation.aggregationCollection.level === 0 &&
        code.level >= 0 &&
        !boolean &&
        state_aggregation.agregationLoading
      ) {
        return state_status.writeErrorCode(6, dm_id);
      }
      if (
        code.level >= state_aggregation.aggregationCollection.level &&
        boolean &&
        state_aggregation.agregationLoading
      ) {
        return state_status.writeErrorCode(6, dm_id);
      }
      if (
        state_aggregation.aggregationCollection.level > 0 &&
        code.level === undefined &&
        state_aggregation.agregationLoading
      ) {
        return state_status.writeErrorCode(6, dm_id);
      }
      if (
        code.parent_id !== null &&
        !this.checkPreaggr(code) &&
        state_aggregation.agregationLoading &&
        boolean &&
        code.parent_id !== ''
      ) {
        return state_status.writeErrorCode(2, dm_id);
      }
      if (
        code.parent_id !== null &&
        !this.checkPreaggr(code.parent_id) &&
        state_aggregation.type_aggretion === 'new' &&
        code.parent_id !== ''
      ) {
        return state_status.writeErrorCode(2, dm_id);
      }
      if (this.checkPreaggr(code) && state_aggregation.agregationLoading) {
        return state_status.writeErrorCode(20, dm_id);
      }
      if (
        this.checkPreaggr(code) &&
        state_aggregation.type_aggretion === 'new'
      ) {
        return state_status.writeErrorCode(20, dm_id);
      }
      if (code.status < 30) {
        return state_status.writeErrorCode(3, code.status);
      }

      if (
        code.status !== 30 &&
        code.status !== 70 &&
        !async_state.aggr_60_80 &&
        !state_aggregation.agregationLoading
      ) {
        return state_status.writeErrorCode(3, code.status);
      }
      if (
        (state_aggregation.structure_list_aggregation.length - 1 ===
          code.level ||
          state_aggregation.structure_list_aggregation.length === 0) &&
        state_aggregation.type_aggretion === 'new' &&
        !state_aggregation.aggregationCollection.currentDimension
      ) {
        return state_status.writeErrorCode(10, dm_id);
      }
      if (
        code.status > 30 &&
        code.status !== 70 &&
        !async_state.aggr_60_80 &&
        !boolean &&
        !state_aggregation.agregationLoading
      ) {
        return state_status.writeErrorCode(3, code.status);
      }
      // проверка на 0 вложенность у агрегатов которые мы добавляем в стостав
      if (state_aggregation.aggregationCollection.level > 0) {
        let lenghtAggr = null;
        // Если сбор агрегатов
        if (this.result._dm.level === 0) {
          lenghtAggr = await apiRequest.getAggregateList(dm_id);
        } else {
          lenghtAggr = await apiRequest.getAllAggregates(dm_id);
        }
        // если изменение агрегатов
        if (
          (lenghtAggr?.length === 0 || !lenghtAggr) &&
          state_aggregation.agregationLoading
        ) {
          return state_status.writeErrorCode(19, dm_id);
        }
        // Если сбор агрегатов
        if (
          (lenghtAggr?.length === 0 || !lenghtAggr) &&
          state_aggregation.type_aggretion === 'new'
        ) {
          return state_status.writeErrorCode(24, dm_id);
        }
      }
      // if (code.status === 50) {
      //   return state_status.writeErrorCode(7, code.status);
      // }

      if (
        code.status > 30 &&
        code.status !== 70 &&
        async_state.aggr_60_80 &&
        !state_aggregation.agregationLoading &&
        (state_aggregation.type_aggretion === 'new' ||
          state_aggregation.type_aggretion === 'speed' ||
          state_aggregation.type_aggretion === 'patch')
      ) {
        state_status.setParametersStatusCode(false);
        return state.setParameters('modal_60_80', true);
      }
      if (
        state_aggregation.aggregationCollection.task !== code.taskid &&
        !state_aggregation.ignor_tasks
      ) {
        return state_status.writeErrorCode(8, code.taskid);
      }
      if (
        state_aggregation.aggregationCollection.task !== code.taskid &&
        state_aggregation.ignor_tasks
      ) {
        state.setScanAllowed(true);
        state_debug.addRowDebugAction(
          `Агрегация ${state_aggregation.aggregationCollection.task}`,
          `КМ ${dm_id} из другого задание. Добавление разрешено`,
          tasksGreen,
        );
        this.result.alienTask = true;
      } else {
        state_debug.addRowDebugAction(
          `Агрегация ${state_aggregation.aggregationCollection.task}`,
          `${dm_id} отсканирован в агрегат (пока не собран)`,
          tasksGreen,
        );
      }
      state_status.setParametersStatusCode(false);
    } catch (e) {
      console.error(e);
    } finally {
      return this.result;
    }
  };

  checkPreaggr = dm => {
    if (
      /PREAGGR_/.test(dm?.unit_id) ||
      /PREAGGR_/.test(dm?.parent_id) ||
      /PREAGGR_/.test(dm?.aggregate) ||
      /PREAGGR_/.test(dm?.dm) ||
      /PREAGGR_/.test(dm?.all_dm)
    ) {
      return true;
    } else {
      return false;
    }
  };
}
export default new checkDM();
