import state from '../../state/state';
import apiRequest from '../../api/api.request';
import { assertSerializationCounters } from '../engine/assertionEngine';
import {
  syncStoreDmVerifiedFromState,
  verifySerializationCountersAfterPatch,
} from '../utils/serializationCounters';

jest.mock('../../state/state_scan_code', () => ({
  __esModule: true,
  default: { scaningCode: jest.fn(raw => ({ dm: raw })) },
}));

jest.mock('../../state/state', () => ({
  __esModule: true,
  default: { count_verification: 10 },
}));

jest.mock('../../api/api.request', () => ({
  __esModule: true,
  default: {
    checkCountDM: jest.fn(),
  },
}));

describe('serializationCounters', () => {
  beforeEach(() => {
    state.count_verification = 10;
    apiRequest.checkCountDM.mockReset();
  });

  it('должен синхронизировать autoTestData из state', () => {
    const store = {
      autoTestData: {
        counters: { dm: { verified: 0, printed: 0, defects: 0 } },
      },
      setAutoTestData: jest.fn(partial => {
        store.autoTestData = { ...store.autoTestData, ...partial };
        if (partial.counters) {
          store.autoTestData.counters = {
            ...store.autoTestData.counters,
            ...partial.counters,
          };
        }
      }),
    };

    const verified = syncStoreDmVerifiedFromState(store);
    expect(verified).toBe(10);
    expect(store.autoTestData.counters.dm.verified).toBe(10);
  });

  it('должен проверять счётчики после patch по baseline', async () => {
    state.count_verification = 53;
    apiRequest.checkCountDM.mockResolvedValue({ verified: 53 });

    const result = await verifySerializationCountersAfterPatch(
      { taskid: 1001 },
      52,
    );
    expect(result.pass).toBe(true);
  });
});
