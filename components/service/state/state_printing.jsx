import { makeAutoObservable } from 'mobx';
import apiRequest from '../api/api.request';
import async_state from './async_state';
import state_status from './state_status';

class statePrinting {
  constructor() {
    makeAutoObservable(this);
  }

  listPrintersFlag = false;
  template_is_update = true;

  priners = [
    {
      name: 'GODEX',
      id: 0,
    },
    {
      name: 'SAVEMA',
      id: 1,
    },
    {
      name: 'LINX',
      id: 2,
    },
    {
      name: 'DOMINO',
      id: 3,
    },
    {
      name: 'TSPL',
      id: 4,
    },
    {
      name: 'LABELPOINT',
      id: 5,
    },
    {
      name: 'OLDPRINTER',
      id: 5,
    },
    {
      name: 'WINPRINTER',
      id: 7,
    },
    {
      name: 'TSPLDesktop',
      id: 8,
    },
    {
      name: 'GODEXOLDFIRMWARE',
      id: 9,
    },
  ];

  printingPing = async () => {};

  checkTypePrint = type => {
    let lang_printer;
    if (type !== 0 && type !== 4 && type !== 6 && type !== 8 && type !== 9) {
      return state_status.writeErrorPrinter(3);
    } else if (type === 4 || type === 8) {
      lang_printer = 'tspl';
    } else if (type === 0 || type === 9) {
      lang_printer = 'ezpl';
    } else if (type === 6) {
      lang_printer = async_state.old_printer;
    }
    return lang_printer || null;
  };

  getListPrinter = async () => {
    const res = await apiRequest.getUnusedPrinters();
    const printerStateID = res.find(
      p => p.id === JSON.parse(async_state.printer_reprinting).id,
    );
    if (!printerStateID) {
      await async_state.getStoreData(
        'printer_reprinting',
        JSON.stringify({ name: null }),
      );
    } else {
      await async_state.getStoreData(
        'printer_reprinting',
        JSON.stringify(printerStateID),
      );
      console.log(
        '!printerStateID 3',
        printerStateID,
        async_state.printer_reprinting,
      );
    }
    return res;
    // setListPrinters(res);
  };

  setParameters = (name, value) => {
    this[name] = value;
  };
}

export default new statePrinting();
