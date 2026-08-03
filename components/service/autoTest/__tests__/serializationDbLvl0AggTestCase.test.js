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

jest.mock('../../state/state_aggregation', () => ({
  __esModule: true,
  default: {
    structure_list_aggregation: [{ verified: 0 }],
  },
}));

jest.mock('../../api/api.request', () => ({
  __esModule: true,
  default: {
    checkCountDM: jest.fn().mockResolvedValue({ verified: 6 }),
    checkCountAggr: jest.fn().mockResolvedValue({ verified: 1 }),
  },
}));

jest.mock('../drivers/settingsDriver', () => ({
  __esModule: true,
  default: {
    ensureModeScanToPrintStatus: jest.fn().mockResolvedValue(true),
    ensureControlPrintAggregationDisabled: jest.fn().mockResolvedValue(true),
  },
}));

import apiRequest from '../../api/api.request';
import state from '../../state/state';
import state_aggregation from '../../state/state_aggregation';
import serializationDbLvl0AggTestCase from '../cases/serializationDbLvl0AggTestCase';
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
    startStep: jest.fn((stepName, testCaseId = 'serialization-db-lvl0-agg') => {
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

describe('serializationDbLvl0AggTestCase', () => {
  const task = {
    taskid: 1001,
    amount: 100,
    dimensions: { 0: { name: 'Короб', size: 2 } },
    product: { gtin: '04600000001234', name: 'Тест' },
  };

  const buildStore = () => {
    let indexScan = 0;
    let verified = 5;
    let level0Verified = 0;
    const store = {
      autoTestData: {
        task,
        list_dm: [0, 1, 2, 3, 4, 5, 6, 7].map(createListItem),
        index_scan: 0,
        counters: {
          dm: { verified: 5, printed: 0, defects: 0 },
          level_0: { verified: 0, printed: 0, defects: 0 },
        },
      },
      _scanHandler: jest.fn(),
      _scanHandlerOwner: 'serialization',
      hasScanHandler: jest.fn(owner => owner === 'serialization'),
      queryAggregationControls: {
        answerLevel: jest.fn().mockResolvedValue(undefined),
      },
      serializationControls: {
        interrupt: jest.fn(() => {
          store.serializationControls.confirmInterrupt = jest.fn();
        }),
        confirmInterrupt: jest.fn(),
      },
      noCompectControls: null,
      prepareSerializationWaits: jest.fn(),
      setAutoAnswerLevel0Aggregation: jest.fn(),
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
      prepareNextAggregationWait: jest.fn(),
      waitForNextAggregation: jest.fn().mockResolvedValue({ level: 0, verified: 1 }),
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
      incrementLevel0VerifiedCounter: jest.fn(() => {
        level0Verified += 1;
        store.autoTestData.counters.level_0.verified = level0Verified;
        state_aggregation.structure_list_aggregation[0].verified = level0Verified;
        apiRequest.checkCountAggr.mockResolvedValue({ verified: level0Verified });
        return level0Verified;
      }),
    };
    return store;
  };

  it('должен иметь id и name', () => {
    expect(serializationDbLvl0AggTestCase.id).toBe('serialization-db-lvl0-agg');
    expect(serializationDbLvl0AggTestCase.name).toContain('агрегация 0');
  });

  it('должен выполнить 2 агрегата и прервать сериализацию', async () => {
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

    await serializationDbLvl0AggTestCase.run(ctx);

    expect(ctx.navigation.navigateTo).toHaveBeenCalledWith(ROUTE_TASKS);
    expect(scanner.scan).toHaveBeenCalledTimes(4);
    expect(store.incrementIndexScan).toHaveBeenCalledTimes(4);
    expect(store.setAutoTestData).toHaveBeenCalled();
    expect(store.incrementLevel0VerifiedCounter).toHaveBeenCalledTimes(2);
    expect(store.serializationControls.interrupt).toHaveBeenCalled();
    expect(store.serializationControls.confirmInterrupt).toHaveBeenCalled();
  });
});
