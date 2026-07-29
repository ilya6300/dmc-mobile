import { makeAutoObservable } from 'mobx';
import state_scan_code from '../../state/state_scan_code';
import { SCAN_COUNT_DEFAULT, SCAN_INTERVAL_MS } from '../utils/constants';

export const createInitialAutoTestData = taskid => ({
  taskid,
  task: null,
  counters: {
    dm: { verified: 0, printed: 0, defects: 0 },
  },
  list_dm: [],
  list_aggregate: [],
  index_scan: 0,
});

class AutoTestStore {
  constructor() {
    makeAutoObservable(this);
    this.reset();
  }

  moduleEnabled = false;
  runStatus = 'idle';
  autoTestData = createInitialAutoTestData(null);
  config = {
    taskid: '',
    scanIntervalMs: SCAN_INTERVAL_MS,
    scanCount: SCAN_COUNT_DEFAULT,
  };
  lastScanResult = null;
  _scanHandler = null;
  _scanCompleteResolve = null;
  _scanCompleteReject = null;
  dmInfoControls = null;

  reset() {
    this.runStatus = 'idle';
    this.autoTestData = createInitialAutoTestData(
      this.config.taskid ? Number(this.config.taskid) : null,
    );
    this.lastScanResult = null;
    this._scanHandler = null;
    this._scanCompleteResolve = null;
    this._scanCompleteReject = null;
  }

  setModuleEnabled(value) {
    this.moduleEnabled = value;
    if (!value) {
      this.reset();
    }
  }

  setConfigTaskid = value => {
    this.config = { ...this.config, taskid: value };
  };

  setAutoTestData(partial) {
    this.autoTestData = { ...this.autoTestData, ...partial };
  }

  incrementIndexScan() {
    this.autoTestData = {
      ...this.autoTestData,
      index_scan: this.autoTestData.index_scan + 1,
    };
  }

  setLastScanResult(result) {
    this.lastScanResult = result;
    this.notifyScanComplete();
  }

  registerScanHandler(handler) {
    this._scanHandler = handler;
  }

  unregisterScanHandler() {
    this._scanHandler = null;
  }

  setDmInfoControls(controls) {
    this.dmInfoControls = controls;
  }

  closeDmInfoResult() {
    this.dmInfoControls?.closeResult?.();
  }

  notifyScanComplete() {
    if (this._scanCompleteResolve) {
      this._scanCompleteResolve();
      this._scanCompleteResolve = null;
      this._scanCompleteReject = null;
    }
  }

  notifyScanError(error) {
    if (this._scanCompleteReject) {
      this._scanCompleteReject(error);
      this._scanCompleteResolve = null;
      this._scanCompleteReject = null;
    }
  }

  triggerScan(rawCode) {
    if (!this._scanHandler) {
      return Promise.reject(new Error('Scan handler не зарегистрирован (DMInfo)'));
    }

    return new Promise((resolve, reject) => {
      this._scanCompleteResolve = resolve;
      this._scanCompleteReject = reject;

      try {
        const dm_id = state_scan_code.scaningCode(rawCode);
        const result = this._scanHandler(dm_id);
        if (result?.then) {
          result.catch(error => this.notifyScanError(error));
        }
      } catch (error) {
        this.notifyScanError(error);
      }
    });
  }

  setRunStatus(status) {
    this.runStatus = status;
  }
}

export default new AutoTestStore();
