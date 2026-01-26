import { makeAutoObservable } from 'mobx';
import { error, tasksGreen } from '../../../style/var_style';
import async_state from './async_state';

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
    // const date = new Date();
    // this.list_debug = [
    //   ...this.list_debug,
    //   new Log(this.row_id, name, message, color, date.toLocaleTimeString()),
    // ];
    // this.row_id = this.row_id + 1;
  };

  accumulatorPing = () => {
    if (this.list_ping.length > 10) {
      this.list_ping.length = 10;
      this.list_debug.length = 10;
    }

    accumulator = this.list_ping.reduce((acc, curent) => acc + curent, 0);

    this.accumulator = Math.round(accumulator / this.list_ping.length);
    if (async_state.dubug_mode) {
      console.debug('Время последних десяти api-запросов в ms', this.list_ping);
      console.debug(
        'Среднее время последних десяти api-запросов',
        this.accumulator,
        'ms',
      );
    }
  };

  addRowDebugTime = async (name, startTime, limit) => {
    const endTime = new Date();
    const executionTime = endTime - startTime;
    const date = new Date();
    console.log('addRowDebugTime', startTime, executionTime);
    if (executionTime > limit) {
      console.error(name, `${executionTime} ms`);
    } else {
      console.log(name, `${executionTime} ms`);
    }
    this.list_ping.unshift(executionTime);
    this.accumulatorPing();
    //

    // this.list_debug = [
    //   ...this.list_debug,
    this.list_debug.unshift(
      new Log(
        this.row_id,
        name,
        `${executionTime} ms`,
        executionTime < 150
          ? tasksGreen
          : executionTime > limit
          ? error
          : !async_state.black_theme
          ? 'black'
          : 'white',
        date.toLocaleTimeString(),
      ),
    );
    //   console.log(name, date.toLocaleTimeString()),
    // ];
    this.row_id = this.row_id + 1;
  };
}

export default new stateDebug();
