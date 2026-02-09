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

    ////////////////////
    this.resetResultCheckDM();
    if (!data_code) {
      this.result._dm = data_code;
    } else {
      this.result._dm = await apiRequest.dmInfo(dm_id);
    }
    const code = this.result._dm;
    // Сериализация ТИПОГРАФИЯ

    if (!code && JSON.stringify(code) === '{}')
      return state_status.writeErrorCode(5, dm_id);

    if (state_aggregation.tasks.use_printed_dm && boolean) {
      if (code.taskid === null || code.taskid === '') {
        return state_status.writeErrorCode(8, dm_id);
      }
      if (code.gtin !== state_aggregation.tasks.product.gtin) {
        return state_status.writeErrorCode(1, dm_id);
      }
      if (code.status === 50) {
        return state_status.writeErrorCode(7, dm_id);
      }
      if (code.status >= 30) {
        return state_status.writeErrorCode(11, dm_id);
      }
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

      const taskCheck = code.taskid ? code.taskid : code.task;
      if (
        taskCheck !== state_aggregation.tasks.taskid &&
        !state_aggregation.tasks.use_printed_dm
      ) {
        return state_status.writeErrorCode(8, dm_id);
      }
    }

    // Не обработано
    // Для агрегации
    // if (code.gtin !== state_aggregation.aggregationCollection.gtin) {
    //   await this.updateResult(`GTIN ${dm_id} не соответствует заданию!`);
    //   // return this.result;
    // }
    // if (
    //   code.aggregate !== null &&
    //   !this.checkPreaggr(code) &&
    //   code.aggregate !== ''
    // ) {
    //   await this.updateResult(`КМ ${dm_id} находится в другом агрегате!`);
    //   // return this.result;
    // }
    // if (code.status < 30) {
    //   await this.updateResult(`Неподходящий статус. Статус: ${code.status}`);
    //   // return this.result;
    // }
  };

  checkResultCodeAggregate = async (dm_id, boolean, data_code) => {
    // dm_id - строка кода, по которому делаем запрос.
    // boolean - для агрегации, true - режим агрегации изменение агрегата. boolean для штучных кодов, true - запрос на проверку типографских кодов, которые ещё не имеют статус 30
    // data_code - принимает готовый объект, чтобы не делать лишний запрос на сервер

    ////////////////////
    try {
      if (data_code) {
        this.result._dm = data_code;
      } else {
        this.result._dm = await apiRequest.dmInfo(dm_id);
        if (
          boolean &&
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
        }
      }
      const code = this.result._dm;
      if (!code || JSON.stringify(code) === '{}') {
        return state_status.writeErrorCode(5, dm_id);
      }
      if (code?.unit_id) {
        code.dm = code.unit_id;
      } else {
        code.parent_id = code.aggregate;
      }
      //  if (code.gtin !== state_aggregation.aggregationCollection.gtin) {
      //   await this.updateResult(`GTIN ${dm_id} не соответствует заданию!`);
      //   // return this.result;
      // }
      // if (
      //   code.aggregate !== null &&
      //   !this.checkPreaggr(code) &&
      //   code.aggregate !== ''
      // ) {
      //   await this.updateResult(`КМ ${dm_id} находится в другом агрегате!`);
      //   // return this.result;
      // }
      // if (code.status < 30) {
      //   await this.updateResult(`Неподходящий статус. Статус: ${code.status}`);
      //   // return this.result;
      // }

      const downLvl =
        state_aggregation.aggregationCollection.level - 1 < 0
          ? 0
          : state_aggregation.aggregationCollection.level - 1;
      //
      if (
        downLvl !== code.level &&
        code.level !== undefined &&
        state_aggregation.aggregationCollection.level > 0 &&
        // !boolean &&
        state_aggregation.agregationLoading
      ) {
        return state_status.writeErrorCode(6, dm_id);
      }
      // Для сбора агрегации 0 уровня, чтобы не добавлялись агрегаты 0 уровня
      if (
        state_aggregation.aggregationCollection.level === 0 &&
        code.level === 0 &&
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
        state_aggregation.agregationLoading &&
        boolean &&
        code.parent_id !== ''
      ) {
        console.log(
          '!2cpde2333',
          code.parent_id,
          this.checkPreaggr(code),
          boolean,
        );
        return state_status.writeErrorCode(2, dm_id);
      }
      if (
        code.parent_id !== null &&
        !this.checkPreaggr(code) &&
        !boolean &&
        code.parent_id !== ''
      ) {
        return state_status.writeErrorCode(2, dm_id);
      }
      if (
        (state_aggregation.structure_list_aggregation.length - 1 ===
          code.level ||
          state_aggregation.structure_list_aggregation.length === 0) &&
        !boolean
      ) {
        return state_status.writeErrorCode(10, dm_id);
      }
      /////////////////////
      // if (
      //   (this.result._dm.parent_id !== null &&
      //     this.checkPreaggr(this.result._dm) &&
      //     boolean &&
      //     this.result._dm.parent_id !== '') ||
      //   (this.result._dm.parent_id !== null &&
      //     !this.checkPreaggr(this.result._dm) &&
      //     !boolean &&
      //     this.result._dm.parent_id !== '')
      // ) {
      //   await this.updateResult(`КМ ${dm_id} находится в другом агрегате!`);
      //   // return this.result;
      // }
      ///////////////////
      if (code.status < 30) {
        return state_status.writeErrorCode(3, code.status);
        // await this.updateResult(
        //   `Неподходящий статус. Статус: ${code.status}`,
        // );
        // return this.result;
      }
      if (code.status > 30 && !async_state.aggr_60_80 && !boolean) {
        return state_status.writeErrorCode(3, code.status);
        // await this.updateResult(`Неподходящий статус. Статус: ${code.status}`);
        // return this.result;
      }
      if (code.status === 50) {
        return state_status.writeErrorCode(7, code.status);
        // await this.updateResult(`КМ ${dm_id} помечен как брак`);
        // return this.result;
      }
      if (code.status > 30 && async_state.aggr_60_80) {
        return state.setParameters('modal_60_80', true);
      }
      if (
        state_aggregation.aggregationCollection.task !== code.taskid &&
        !state_aggregation.ignor_tasks
      ) {
        return state_status.writeErrorCode(8, code.status);
        // await this.updateResult(`КМ ${dm_id} несоответсвует заданию!`);
        // return this.result;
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
        // return this.result;
      } else {
        state_debug.addRowDebugAction(
          `Агрегация ${state_aggregation.aggregationCollection.task}`,
          `${dm_id} отсканирован в агрегат (пока не собран)`,
          tasksGreen,
        );
        // return this.result;
      }
    } catch (e) {
      console.error(e);
    } finally {
      return this.result;
    }
  };

  // checkResultCode = async (dm_id, boolean, data_code) => {
  //   // dm_id - строка кода, по которому делаем запрос.
  //   // boolean - для агрегации, true - режим агрегации изменение агрегата. boolean для штучных кодов, true - запрос на проверку типографских кодов, которые ещё не имеют статус 30
  //   // data_code - принимает готовый объект, чтобы не делать лишний запрос на сервер
  //   try {
  //     // this.resetResultCheckDM();
  //     // if (!data_code) {
  //     //   this.result._dm = data_code;
  //     // } else {
  //     //   this.result._dm = await apiRequest.dmInfo(dm_id);
  //     // }
  //     if (
  //       state_aggregation.aggregationCollection.level === 0 &&
  //       JSON.stringify(this.result._dm) !== '{}' &&
  //       this.result._dm !== undefined
  //     ) {
  //       // Проверка штучного кода
  //       await this.checkResultCodeDM(boolean);
  //     } else {
  //       await this.checkResultCodeAggregate(dm_id, boolean);
  //     }

  //     // if (this.result._dm.status < 30) {
  //     //   await this.updateResult(
  //     //     `Неподходящий статус. Статус: ${this.result._dm.status}`,
  //     //   );
  //     //   return this.result;
  //     // }
  //     // if (this.result._dm.status > 30 && !async_state.aggr_60_80 && !boolean) {
  //     //   await this.updateResult(
  //     //     `Неподходящий статус. Статус: ${this.result._dm.status}`,
  //     //   );
  //     //   return this.result;
  //     // }
  //     // if (this.result._dm.status === 50) {
  //     //   await this.updateResult(`КМ ${dm_id} помечен как брак`);
  //     //   return this.result;
  //     // }
  //     // if (this.result._dm.status > 30 && async_state.aggr_60_80) {
  //     //   return state.setParameters('modal_60_80', true);
  //     // }
  //     // if (
  //     //   state_aggregation.aggregationCollection.task !==
  //     //     this.result._dm.taskid &&
  //     //   !state_aggregation.ignor_tasks
  //     // ) {
  //     //   await this.updateResult(`КМ ${dm_id} несоответсвует заданию!`);
  //     //   return this.result;
  //     // }
  //     // if (
  //     //   state_aggregation.aggregationCollection.task !==
  //     //     this.result._dm.taskid &&
  //     //   state_aggregation.ignor_tasks
  //     // ) {
  //     //   state.setScanAllowed(true);
  //     //   state_debug.addRowDebugAction(
  //     //     `Агрегация ${state_aggregation.aggregationCollection.task}`,
  //     //     `КМ ${dm_id} из другого задание. Добавление разрешено`,
  //     //     tasksGreen,
  //     //   );
  //     //   this.result.alienTask = true;
  //     //   return this.result;
  //     // } else {
  //     //   state_debug.addRowDebugAction(
  //     //     `Агрегация ${state_aggregation.aggregationCollection.task}`,
  //     //     `${dm_id} отсканирован в агрегат (пока не собран)`,
  //     //     tasksGreen,
  //     //   );
  //     //   return this.result;
  //     // }
  //   } catch (e) {
  //     console.error(e);
  //   }
  // };

  checkPreaggr = dm => {
    if (
      /PREAGGR_/.test(dm.unit_id) ||
      /PREAGGR_/.test(dm.parent_id) ||
      /PREAGGR_/.test(dm.aggregate)
    ) {
      return true;
    } else {
      return false;
    }
  };
}
export default new checkDM();
