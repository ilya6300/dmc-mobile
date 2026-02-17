import { makeAutoObservable } from 'mobx';
import apiRequest from '../api/api.request';
import { error, tasksGreen } from '../../../style/var_style';
import async_state from './async_state';

class stateDiagnostik {
  constructor() {
    makeAutoObservable(this);
  }

  port_list = [
    {
      port: async_state.port,
      color: 'grey',
      func: apiRequest.testServer,
    },
    {
      port: Number(async_state.port) + 1,
      color: 'grey',
      func: apiRequest.codegenAggrDmcTestPort,
    },
    {
      port: async_state.port_print_station,
      color: 'grey',
      func: apiRequest.testBdPrintService,
    },
  ];

  portPing = async () => {
    try {
      this.port_list.map(async port => {
        const res = await port.func();
        if (res) {
          port.color = tasksGreen;
        } else {
          port.color = error;
        }
        return port;
      });
    } catch (e) {
      console.warn(e);
    }
  };
}

export default new stateDiagnostik();
