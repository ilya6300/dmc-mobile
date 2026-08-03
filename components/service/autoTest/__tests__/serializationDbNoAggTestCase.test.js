jest.mock('../../state/state_scan_code', () => ({
  __esModule: true,
  default: { scaningCode: jest.fn(raw => ({ dm: raw })) },
}));

jest.mock('../../state/state', () => ({
  __esModule: true,
  default: {
    server_status: 200,
    count_verification: 5,
  },
}));

jest.mock('../../state/state_status', () => ({
  __esModule: true,
  default: {
    status_dm: { error: false, message: '' },
  },
}));

jest.mock('../../api/api.request', () => ({
  __esModule: true,
  default: {
    checkCountDM: jest.fn().mockResolvedValue({ verified: 6 }),
  },
}));

jest.mock('../drivers/settingsDriver', () => ({
  __esModule: true,
  default: {
    ensureModeScanToPrintStatus: jest.fn().mockResolvedValue(true),
  },
}));

import apiRequest from '../../api/api.request';
import state from '../../state/state';
import serializationDbNoAggTestCase from '../cases/serializationDbNoAggTestCase';
import { ROUTE_TASKS } from '../utils/constants';

const createListItem = (index = 0) => ({
  code: `010460000000123421CODE${index}`,
  status: 10,
  aggregate: false,
});

const createMockReport = () => {
  const steps = [];
  let stepId = 0;
  return {
    steps,
    startStep: jest.fn((stepName, testCaseId = 'serialization-db-no-agg') => {
      const id = ++stepId;
      steps.push({ id, stepName, testCaseId, status: 'pending' });
      return id;
    }),
    passStep: jest.fn((id, message) => {
      const step = steps.find(s => s.id === id);
      if (step) {
        step.status = 'pass';
        step.message = message;
      }
    }),
    failStep: jest.fn((id, message, detail) => {
      const step = steps.find(s => s.id === id);
      if (step) {
        step.status = 'fail';
        step.message = message;
        step.errorDetail = detail;
      }
    }),
    skipStep: jest.fn((id, message, detail) => {
      const step = steps.find(s => s.id === id);
      if (step) {
        step.status = 'skip';
        step.message = message;
        step.errorDetail = detail;
      }
    }),
  };
};

describe('serializationDbNoAggTestCase', () => {
  const task = {
    taskid: 1001,
    amount: 100,
    product: { gtin: '04600000001234', name: 'Тест' },
  };

  const buildStore = () => {
    let indexScan = 0;
    let verified = 5;
    const store = {
      autoTestData: {
        task,
        list_dm: [0, 1, 2, 3, 4, 5].map(createListItem),
        index_scan: 0,
        counters: { dm: { verified: 5, printed: 0, defects: 0 } },
      },
      _scanHandler: jest.fn(),
      _scanHandlerOwner: 'serialization',
      hasScanHandler: jest.fn(owner => owner === 'serialization'),
      queryAggregationControls: {
        answerNo: jest.fn().mockResolvedValue(undefined),
      },
      serializationControls: {
        interrupt: jest.fn(() => {
          store.serializationControls.confirmInterrupt = jest.fn();
        }),
        confirmInterrupt: jest.fn(),
      },
      prepareSerializationWaits: jest.fn(),
      setAutoAnswerNoAggregation: jest.fn(),
      waitForEnterSerialization: jest.fn().mockResolvedValue(true),
      waitForQueryAggregation: jest.fn().mockResolvedValue(true),
      skipQueryAggregationWait: jest.fn(),
      serializationPhase: 'serializing',
      waitForPatchComplete: jest.fn().mockImplementation(async () => {
        state.count_verification += 1;
        apiRequest.checkCountDM.mockResolvedValue({
          verified: state.count_verification,
        });
        return { success: true, status: 200 };
      }),
      setAutoTestData: jest.fn(partial => {
        if (partial.counters) {
          store.autoTestData.counters = {
            ...store.autoTestData.counters,
            ...partial.counters,
            dm: {
              ...store.autoTestData.counters.dm,
              ...(partial.counters.dm || {}),
            },
          };
        }
        Object.assign(store.autoTestData, partial);
      }),
      resetIndexScan: jest.fn(() => {
        indexScan = 0;
        store.autoTestData.index_scan = 0;
      }),
      incrementIndexScan: jest.fn(() => {
        indexScan += 1;
        store.autoTestData.index_scan = indexScan;
      }),
      incrementVerifiedCounter: jest.fn(() => {
        verified += 1;
        store.autoTestData.counters.dm.verified = verified;
        return verified;
      }),
    };
    return store;
  };

  it('должен иметь id и name', () => {
    expect(serializationDbNoAggTestCase.id).toBe('serialization-db-no-agg');
    expect(serializationDbNoAggTestCase.name).toContain('Сериализация');
  });

  it('должен выполнить 5 успешных верификаций и прервать', async () => {
    const store = buildStore();
    store.autoTestData.list_dm = [0, 1, 2, 3, 4, 5, 6, 7].map(createListItem);
    const report = createMockReport();
    let scanCount = 0;
    let successfulPatches = 0;
    state.count_verification = 5;

    const scanner = {
      scan: jest.fn(async () => {
        scanCount += 1;
        if (scanCount === 2 || scanCount === 5) {
          const error = new Error('Код уже сериализован 01046');
          throw error;
        }
        successfulPatches += 1;
      }),
    };

    const ctx = {
      store,
      navigation: {
        navigateTo: jest.fn(),
        waitForRoute: jest.fn().mockResolvedValue(true),
        waitForScanHandler: jest.fn().mockResolvedValue(true),
      },
      scanner,
      report,
      delay: jest.fn().mockResolvedValue(undefined),
      shouldStop: () => false,
    };

    await serializationDbNoAggTestCase.run(ctx);

    expect(ctx.navigation.navigateTo).toHaveBeenCalledWith(ROUTE_TASKS);
    expect(scanner.scan).toHaveBeenCalledTimes(7);
    expect(store.incrementIndexScan).toHaveBeenCalledTimes(7);
    expect(store.setAutoTestData).toHaveBeenCalled();
    expect(report.skipStep).toHaveBeenCalledTimes(2);
    expect(store.serializationControls.interrupt).toHaveBeenCalled();
    expect(store.serializationControls.confirmInterrupt).toHaveBeenCalled();
  });

  it('должен выполнить 5 верификаций без пропусков', async () => {
    const store = buildStore();
    const report = createMockReport();
    let scanCount = 0;
    state.count_verification = 5;

    const scanner = {
      scan: jest.fn(async () => {
        scanCount += 1;
      }),
    };

    const ctx = {
      store,
      navigation: {
        navigateTo: jest.fn(),
        waitForRoute: jest.fn().mockResolvedValue(true),
        waitForScanHandler: jest.fn().mockResolvedValue(true),
      },
      scanner,
      report,
      delay: jest.fn().mockResolvedValue(undefined),
      shouldStop: () => false,
    };

    await serializationDbNoAggTestCase.run(ctx);

    expect(ctx.navigation.navigateTo).toHaveBeenCalledWith(ROUTE_TASKS);
    expect(scanner.scan).toHaveBeenCalledTimes(5);
    expect(store.incrementIndexScan).toHaveBeenCalledTimes(5);
    expect(store.serializationControls.interrupt).toHaveBeenCalled();
    expect(report.passStep).toHaveBeenCalled();
  });
});
