import {makeAutoObservable} from 'mobx';
import {error, tasksGreen} from '../../../style/var_style';
import async_state from './async_state';
import AsyncStorage from '@react-native-async-storage/async-storage';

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

  // getStoreLogs = async name => {
  //   console.log('asyncLogs 1');
  //   try {
  //     if ((await AsyncStorage.getItem(name)) === null) {
  //       // await AsyncStorage.setItem(name, String(value));
  //       return (this.list_debug = []);
  //     } else {
  //       const asyncLogs = await AsyncStorage.getItem(name);
  //       console.log('asyncLogs 2', asyncLogs);
  //       this.list_debug = JSON.parse(asyncLogs);
  //       console.log(this.list_debug);
  //     }
  //   } catch (e) {
  //     console.error(e);
  //   }
  // };

  addRowDebugAction = async (name, message, color) => {
    const date = new Date();
    this.list_debug = [
      ...this.list_debug,
      new Log(this.row_id, name, message, color, date.toLocaleTimeString()),
    ];
    this.row_id = this.row_id + 1;
    // await AsyncStorage.setItem('list_debug', JSON.stringify(this.list_debug));
  };

  addRowDebugTime = async (name, startTime, limit) => {
    const endTime = new Date();
    const executionTime = endTime - startTime;
    const date = new Date();
    this.list_debug = [
      ...this.list_debug,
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
    ];
    // await AsyncStorage.setItem('list_debug', JSON.stringify(this.list_debug));
    this.row_id = this.row_id + 1;
  };
}

export default new stateDebug();
