import { makeAutoObservable } from 'mobx';
import { error, mastYellow, tasksGreen } from '../../../style/var_style';
import async_state from './async_state';
import state_diagostik from './state_diagostik';

class Log {
  constructor(id, name, message, color, date) {
    this.id = id;
    this.name = name;
    this.message = message;
    this.color = color;
    this.date = date;
  }
}

class stateDebug {
  constructor() {
    makeAutoObservable(this, Log);
  }

  list_ping = [];
  row_id = 0;
  list_debug = [];
  list_ping = [];
  accumulator = 0;

  setParametrs = (name, value) => {
    this[name] = value;
  };
  pushArray = (name, value) => {
    this[name] = [...this[name], value];
  };

  addRowDebugAction = async (name, message, color) => {
    console.log(message);
    // const date = new Date();
    // this.list_debug = [
    //   ...this.list_debug,
    //   new Log(this.row_id, name, message, color, date.toLocaleTimeString()),
    // ];
    // this.row_id = this.row_id + 1;
  };

  accumulatorPing = data => {
    if (data.length > 10) {
      data.length = 10;
    }

    accumulator = data.reduce((acc, curent) => acc + curent, 0);

    this.accumulator = Math.round(accumulator / data.length);
    if (async_state.debug_mode) {
      console.log('Время последних десяти api-запросов в ms', data);
      console.log(
        'Среднее время последних десяти api-запросов',
        this.accumulator,
        'ms',
      );
    }
  };

  addRowDebugTime = async (message, port, portObj, startTime, endTime) => {
    try {
      const _endTime = endTime ? endTime : 0;
      const _startTime = startTime.start_time ? startTime.start_time : 0;
      const executionTime = _endTime - _startTime;
      if (!startTime.start_time || !endTime) {
        state_diagostik.checkPortConnect(error, port, executionTime, message);
        // return console.error(message, 'Ошибка подключения!');
      } else {
        if (executionTime > 150) {
          state_diagostik.checkPortConnect(
            mastYellow,
            port,
            executionTime,
            message,
          );
        } else {
          state_diagostik.checkPortConnect(
            tasksGreen,
            port,
            executionTime,
            message,
          );
        }
      }
      this.list_ping.unshift(executionTime);
      this.accumulatorPing(this.list_ping);
      this.row_id = this.row_id + 1;
    } catch (e) {
      console.error(e);
    }
  };
}

export default new stateDebug();
