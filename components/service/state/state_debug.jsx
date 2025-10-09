import {makeAutoObservable} from 'mobx';
import {error, tasksGreen} from '../../../style/var_style';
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

  row_id = 0;
  list_debug = [];

  addRowDebugAction = async (name, message, color) => {
    // const date = new Date();
    // this.list_debug = [
    //   ...this.list_debug,
    //   new Log(this.row_id, name, message, color, date.toLocaleTimeString()),
    // ];
    // this.row_id = this.row_id + 1;
  };

  addRowDebugTime = async (name, startTime, limit) => {
    // const endTime = new Date();
    // const executionTime = endTime - startTime;
    // const date = new Date();
    // this.list_debug = [
    //   ...this.list_debug,
    //   new Log(
    //     this.row_id,
    //     name,
    //     `${executionTime} ms`,
    //     executionTime < 150
    //       ? tasksGreen
    //       : executionTime > limit
    //       ? error
    //       : !async_state.black_theme
    //       ? 'black'
    //       : 'white',
    //     date.toLocaleTimeString(),
    //   ),
    //   console.log(name, date.toLocaleTimeString()),
    // ];
    // this.row_id = this.row_id + 1;
  };
}

export default new stateDebug();
