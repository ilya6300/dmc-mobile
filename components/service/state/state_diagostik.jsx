import { makeAutoObservable } from 'mobx';
import apiRequest from '../api/api.request';
import { error, tasksGreen } from '../../../style/var_style';
import async_state from './async_state';

class stateDiagnostik {
  constructor() {
    makeAutoObservable(this);
  }

  port_list = null;

  updatePortList = parameter => {
    const portNum = Number(parameter.body);
    if (Number.isNaN(portNum)) {
      return;
    }
    if (!this.port_list?.length) {
      this.writePortList();
    }
    if (parameter.nameStorage === 'port') {
      
      this.port_list[0].port = portNum;
      if (this.port_list[1]) {
        this.port_list[1].port = portNum + 1;
      }
    } else if (
      parameter.nameStorage === 'port_print_station' &&
      this.port_list[2]
    ) {
      this.port_list[2].port = portNum;
    }
  };

  writePortList = () => {
    this.port_list = [
      {
        port: async_state.port,
        color: 'grey',
        func: apiRequest?.testServer || null,
        last_ping: '',
        list_ping: [],
      },
      {
        port: Number(async_state.port) + 1,
        color: 'grey',
        func: apiRequest?.codegenAggrDmcTestPort || null,
        last_ping: '',
        list_ping: [],
      },
      {
        port: async_state.port_print_station,
        color: 'grey',
        func: apiRequest?.testBdPrintService || null,
        last_ping: '',
        list_ping: [],
      },
    ];
  };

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

  checkPortConnect = (_color, _port, executionTime, message) => {
    if (this.port_list === null) return;
    const portID = this.port_list.find(
      port => Number(port.port) === Number(_port),
    );
    if (portID) {
      portID.color = _color;
      portID.last_ping = executionTime;
      portID.list_ping.unshift({ ping: executionTime, message: message });
      if (portID.list_ping.length > 10) {
        portID.list_ping.length = 10;
      }
    }
  };
}

export default new stateDiagnostik();
