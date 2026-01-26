import { error, tasksGreen } from '../../style/var_style';
import apiRequest from '../service/api/api.request';
import async_state from '../service/state/async_state';
import state from '../service/state/state';
import state_aggregation from '../service/state/state_aggregation';
import state_debug from '../service/state/state_debug';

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

  checkAggregation = async (dm_id, patch) => {
    try {
      this.result = {
        _dm: null,
        error: null,
        isError: false,
        alienTask: false,
      };
      this.result._dm = await apiRequest.dmInfo(dm_id);
      if (
        state_aggregation.aggregationCollection.level === 0 &&
        JSON.stringify(this.result._dm) !== '{}' &&
        this.result._dm !== undefined
      ) {
        // if (state_aggregation.aggregationCollection.level !== 0) {
        //   await this.updateResult(
        //     `Операция запрещена! Вы пытаетесь добавить штучный КМ в агрегат выше 0 уровня.`,
        //   );
        //   return this.result;
        // }
        console.log('!this.result._dm');
        if (
          this.result._dm.gtin !== state_aggregation.aggregationCollection.gtin
        ) {
          await this.updateResult(`GTIN ${dm_id} не соответствует заданию!`);
          return this.result;
        }
        if (
          this.result._dm.aggregate !== null &&
          !this.checkPreaggr(this.result._dm) &&
          this.result._dm.aggregate !== ''
        ) {
          await this.updateResult(`КМ ${dm_id} находится в другом агрегате!`);
          return this.result;
        }
        if (this.result._dm.status < 30) {
          await this.updateResult(
            `Неподходящий статус. Статус: ${this.result._dm.status}`,
          );
          return this.result;
        }
      } else {
        this.result._dm = await apiRequest.getAggregationID(dm_id);
        if (!this.result._dm) {
          await this.updateResult(
            `Операция запрещена! Вы пытаетесь добавить штучный КМ в агрегат выше 0 уровня.`,
          );
          return this.result;
        }

        if (JSON.stringify(this.result._dm) === '{}') {
          if (!state.error_ping) {
            await this.updateResult(`КМ ${dm_id} не найден в БД`);
          } else {
            await this.updateResult(`Нет подключения к БД`);
          }
          return this.result;
        }
        // if (
        //   this.result._dm.level >=
        //     state_aggregation.aggregationCollection.level &&
        //   state_aggregation.agregationLoading
        // ) {
        //   await this.updateResult(
        //     `Вы пытаетесь добавить в агрегат, другой агрегат этого же уровня или выше`,
        //   );
        //   return this.result;
        // }
        console.log(
          '!!!',
          state_aggregation.aggregationCollection.level - 1,
          this.result._dm.level,
          this.result._dm,
          state_aggregation.aggregationCollection.level - 1 !==
            this.result._dm.level,
          patch,
          state_aggregation.agregationLoading,
        );
        if (
          state_aggregation.aggregationCollection.level - 1 !==
            this.result._dm.level &&
          // !patch &&
          state_aggregation.agregationLoading
        ) {
          await this.updateResult(`Неподходящий уровень агрегата`);
          return this.result;
        }
        console.log(
          'this.result._dm',
          this.result._dm,
          state_aggregation.aggregationCollection.level,
          patch,
        );

        if (
          this.result._dm.level >=
            state_aggregation.aggregationCollection.level &&
          patch &&
          state_aggregation.agregationLoading
        ) {
          await this.updateResult(`Неподходящий уровень агрегата`);
          return this.result;
        }

        if (
          (this.result._dm.parent_id !== null &&
            this.checkPreaggr(this.result._dm) &&
            patch &&
            this.result._dm.parent_id !== '') ||
          (this.result._dm.parent_id !== null &&
            !this.checkPreaggr(this.result._dm) &&
            !patch &&
            this.result._dm.parent_id !== '')
        ) {
          await this.updateResult(`КМ ${dm_id} находится в другом агрегате!`);
          return this.result;
        }
      }

      if (this.result._dm.status < 30) {
        await this.updateResult(
          `Неподходящий статус. Статус: ${this.result._dm.status}`,
        );
        return this.result;
      }
      if (this.result._dm.status > 30 && !async_state.aggr_60_80 && !patch) {
        await this.updateResult(
          `Неподходящий статус. Статус: ${this.result._dm.status}`,
        );
        return this.result;
      }
      if (this.result._dm.status === 50) {
        await this.updateResult(`КМ ${dm_id} помечен как брак`);
        return this.result;
      }
      if (this.result._dm.status > 30 && async_state.aggr_60_80) {
        return state.setParameters('modal_60_80', true);
      }
      if (
        state_aggregation.aggregationCollection.task !==
          this.result._dm.taskid &&
        !state_aggregation.ignor_tasks
      ) {
        await this.updateResult(`КМ ${dm_id} несоответсвует заданию!`);
        return this.result;
      }
      if (
        state_aggregation.aggregationCollection.task !==
          this.result._dm.taskid &&
        state_aggregation.ignor_tasks
      ) {
        state.setScanAllowed(true);
        state_debug.addRowDebugAction(
          `Агрегация ${state_aggregation.aggregationCollection.task}`,
          `КМ ${dm_id} из другого задание. Добавление разрешено`,
          tasksGreen,
        );
        this.result.alienTask = true;
        return this.result;
      } else {
        state_debug.addRowDebugAction(
          `Агрегация ${state_aggregation.aggregationCollection.task}`,
          `${dm_id} отсканирован в агрегат (пока не собран)`,
          tasksGreen,
        );
        return this.result;
      }
    } catch (e) {
      console.error(e);
    }
  };

  checkPreaggr = dm => {
    if (
      /PREAGGR_/.test(dm.unit_id) ||
      /PREAGGR_/.test(dm.parent_id) ||
      /PREAGGR_/.test(dm.aggregate)
    ) {
      console.log('PREAGGR_ true');
      return true;
    } else {
      console.log('PREAGGR_ false', dm);
      return false;
    }
  };
}
export default new checkDM();
