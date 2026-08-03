import { makeAutoObservable } from 'mobx';
import state_scan_code from '../../state/state_scan_code';
import {
  SCAN_COUNT_DEFAULT,
  SCAN_INTERVAL_MS,
  TEST_CASE_OPTIONS,
} from '../utils/constants';

const buildDefaultEnabledTestCases = () => {
  const enabled = {};
  TEST_CASE_OPTIONS.forEach(option => {
    enabled[option.id] = option.implemented;
  });
  return enabled;
};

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

const createWaiter = (timeoutMs, label) => {
  let timer;
  const timeoutPromise = new Promise((_, reject) => {
    timer = setTimeout(
      () => reject(new Error(`Таймаут ожидания: ${label}`)),
      timeoutMs,
    );
  });
  let resolveFn;
  let rejectFn;
  const promise = new Promise((resolve, reject) => {
    resolveFn = value => {
      clearTimeout(timer);
      resolve(value);
    };
    rejectFn = error => {
      clearTimeout(timer);
      reject(error);
    };
  });
  return {
    promise: Promise.race([promise, timeoutPromise]),
    resolve: resolveFn,
    reject: rejectFn,
  };
};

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
  enabledTestCases = buildDefaultEnabledTestCases();
  showSettings = false;
  lastScanResult = null;
  _scanHandler = null;
  _scanHandlerOwner = null;
  _pendingEnterSerialization = false;
  _scanCompleteResolve = null;
  _scanCompleteReject = null;
  dmInfoControls = null;
  serializationPhase = 'idle';
  queryAggregationControls = null;
  serializationControls = null;
  noCompectControls = null;
  appControls = null;
  autoAnswerNoAggregation = false;
  autoAnswerLevel0Aggregation = false;
  _enterSerializationWaiter = null;
  _queryAggregationWaiter = null;
  _patchCompleteWaiter = null;
  _nextAggregationWaiter = null;
  _pendingPatchResult = null;
  _pendingPatchError = null;

  reset() {
    this.runStatus = 'idle';
    this.showSettings = false;
    this.autoTestData = createInitialAutoTestData(
      this.config.taskid ? Number(this.config.taskid) : null,
    );
    this.lastScanResult = null;
    this._scanHandler = null;
    this._scanHandlerOwner = null;
    this._pendingEnterSerialization = false;
    this._scanCompleteResolve = null;
    this._scanCompleteReject = null;
    this.serializationPhase = 'idle';
    this.queryAggregationControls = null;
    this.serializationControls = null;
    this.noCompectControls = null;
    this.autoAnswerNoAggregation = false;
    this.autoAnswerLevel0Aggregation = false;
    this._clearSerializationWaiters();
  }

  _clearSerializationWaiters() {
    this._enterSerializationWaiter = null;
    this._queryAggregationWaiter = null;
    this._patchCompleteWaiter = null;
    this._nextAggregationWaiter = null;
    this._pendingPatchResult = null;
    this._pendingPatchError = null;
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

  setShowSettings(value) {
    this.showSettings = value;
  }

  setTestCaseEnabled(id, value) {
    this.enabledTestCases = { ...this.enabledTestCases, [id]: value };
  }

  getEnabledTestCaseIds() {
    return TEST_CASE_OPTIONS
      .filter(option => this.enabledTestCases[option.id])
      .map(option => option.id);
  }

  setAutoTestData(partial) {
    this.autoTestData = { ...this.autoTestData, ...partial };
  }

  resetIndexScan() {
    this.autoTestData = {
      ...this.autoTestData,
      index_scan: 0,
    };
  }

  incrementIndexScan() {
    this.autoTestData = {
      ...this.autoTestData,
      index_scan: this.autoTestData.index_scan + 1,
    };
  }

  incrementVerifiedCounter() {
    const verified = this.autoTestData.counters.dm.verified + 1;
    this.autoTestData = {
      ...this.autoTestData,
      counters: {
        ...this.autoTestData.counters,
        dm: {
          ...this.autoTestData.counters.dm,
          verified,
        },
      },
    };
    return verified;
  }

  incrementLevel0VerifiedCounter() {
    const current = this.autoTestData.counters.level_0 ?? {
      verified: 0,
      printed: 0,
      defects: 0,
    };
    const verified = current.verified + 1;
    this.autoTestData = {
      ...this.autoTestData,
      counters: {
        ...this.autoTestData.counters,
        level_0: {
          ...current,
          verified,
        },
      },
    };
    return verified;
  }

  setLastScanResult(result) {
    this.lastScanResult = result;
    this.notifyScanComplete();
  }

  registerScanHandler(handler, owner = null) {
    this._scanHandler = handler;
    this._scanHandlerOwner = owner;
  }

  unregisterScanHandler() {
    this._scanHandler = null;
    this._scanHandlerOwner = null;
  }

  hasScanHandler(owner = null) {
    if (!this._scanHandler) {
      return false;
    }
    if (!owner) {
      return true;
    }
    return this._scanHandlerOwner === owner;
  }

  setDmInfoControls(controls) {
    this.dmInfoControls = controls;
  }

  closeDmInfoResult() {
    this.dmInfoControls?.closeResult?.();
  }

  setSerializationPhase(phase) {
    this.serializationPhase = phase;
  }

  setQueryAggregationControls(controls) {
    this.queryAggregationControls = controls;
  }

  setSerializationControls(controls) {
    this.serializationControls = controls;
  }

  setNoCompectControls(controls) {
    this.noCompectControls = controls;
  }

  setAppControls(controls) {
    this.appControls = controls;
  }

  setAutoAnswerNoAggregation(value) {
    this.autoAnswerNoAggregation = value;
  }

  setAutoAnswerLevel0Aggregation(value) {
    this.autoAnswerLevel0Aggregation = value;
  }

  prepareSerializationWaits(timeoutMs = 30000) {
    this._pendingPatchResult = null;
    this._pendingPatchError = null;
    this._pendingEnterSerialization = false;
    this._enterSerializationWaiter = createWaiter(
      timeoutMs,
      'вход в сериализацию',
    );
    this._queryAggregationWaiter = createWaiter(
      timeoutMs,
      'QueryTaskAgregation',
    );
    this._patchCompleteWaiter = createWaiter(timeoutMs, 'patchDM');
  }

  waitForEnterSerialization() {
    if (this._pendingEnterSerialization) {
      this._pendingEnterSerialization = false;
      return Promise.resolve(true);
    }
    if (!this._enterSerializationWaiter) {
      return Promise.reject(new Error('Ожидание входа в сериализацию не подготовлено'));
    }
    return this._enterSerializationWaiter.promise;
  }

  waitForQueryAggregation() {
    if (!this._queryAggregationWaiter) {
      return Promise.reject(
        new Error('Ожидание QueryTaskAgregation не подготовлено'),
      );
    }
    return this._queryAggregationWaiter.promise;
  }

  waitForPatchComplete() {
    if (this._pendingPatchError) {
      const error = this._pendingPatchError;
      this._pendingPatchError = null;
      return Promise.reject(error);
    }
    if (this._pendingPatchResult) {
      const result = this._pendingPatchResult;
      this._pendingPatchResult = null;
      return Promise.resolve(result);
    }
    if (!this._patchCompleteWaiter) {
      return Promise.reject(new Error('Ожидание patchDM не подготовлено'));
    }
    return this._patchCompleteWaiter.promise;
  }

  prepareNextAggregationWait(timeoutMs = 120000) {
    this._nextAggregationWaiter = createWaiter(timeoutMs, 'nextAggregation');
  }

  waitForNextAggregation() {
    if (!this._nextAggregationWaiter) {
      return Promise.reject(
        new Error('Ожидание nextAggregation не подготовлено'),
      );
    }
    return this._nextAggregationWaiter.promise;
  }

  notifyNextAggregationComplete(result) {
    if (this._nextAggregationWaiter) {
      this._nextAggregationWaiter.resolve(result);
      this._nextAggregationWaiter = null;
    }
  }

  notifyNextAggregationError(error) {
    const aggregationError =
      error instanceof Error ? error : new Error(String(error));
    if (this._nextAggregationWaiter) {
      this._nextAggregationWaiter.reject(aggregationError);
      this._nextAggregationWaiter = null;
    }
  }

  notifyEnterSerialization() {
    this.serializationPhase = 'entering';
    if (this._enterSerializationWaiter) {
      this._enterSerializationWaiter.resolve(true);
      this._enterSerializationWaiter = null;
      return;
    }
    this._pendingEnterSerialization = true;
  }

  notifyQueryAggregationVisible() {
    this.serializationPhase = 'queryAggregation';
    this._queryAggregationWaiter?.resolve(true);
    this._queryAggregationWaiter = null;
  }

  skipQueryAggregationWait() {
    this._queryAggregationWaiter?.resolve(false);
    this._queryAggregationWaiter = null;
  }

  notifyPatchComplete(result) {
    this._pendingPatchResult = result;
    if (this._patchCompleteWaiter) {
      this._patchCompleteWaiter.resolve(result);
      this._patchCompleteWaiter = null;
    }
  }

  notifyPatchError(error) {
    const patchError = error instanceof Error ? error : new Error(String(error));
    this._pendingPatchError = patchError;
    this._patchCompleteWaiter = null;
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

  triggerScan(rawCode, expectedOwner = null) {
    if (!this._scanHandler) {
      return Promise.reject(
        new Error('Scan handler не зарегистрирован'),
      );
    }
    if (expectedOwner && this._scanHandlerOwner !== expectedOwner) {
      return Promise.reject(
        new Error(
          `Неверный scan handler: ожидался "${expectedOwner}", активен "${this._scanHandlerOwner || 'unknown'}"`,
        ),
      );
    }

    return new Promise((resolve, reject) => {
      this._scanCompleteResolve = resolve;
      this._scanCompleteReject = reject;

      try {
        const dm_id = state_scan_code.scaningCode(rawCode);
        const result = this._scanHandler(dm_id);
        if (result?.then) {
          result
            .then(() => this.notifyScanComplete())
            .catch(error => this.notifyScanError(error));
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
