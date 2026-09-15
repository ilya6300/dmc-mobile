const mockReq = jest.fn();
const mockReqPatch = jest.fn();

jest.mock('axios', () => ({
  __esModule: true,
  default: jest.fn(),
}));

jest.mock('react-native-quick-crypto', () => ({
  createHash: jest.fn(),
}));

jest.mock('../../../style/var_style', () => ({
  error: '#ff0000',
  tasksGreen: '#00ff00',
}));

jest.mock('../../agregation/check.dm', () => ({
  __esModule: true,
  default: jest.fn(),
}));

jest.mock('../../test/state.debug', () => ({
  __esModule: true,
  default: {},
}));

jest.mock('../state/async_state', () => ({
  __esModule: true,
  default: {},
}));

jest.mock('../state/auto_test_settings', () => ({
  __esModule: true,
  default: {},
}));

jest.mock('../state/state', () => ({
  __esModule: true,
  default: {
    setParamrtersRetry: jest.fn(),
    setScanAllowed: jest.fn(),
  },
}));

jest.mock('../state/state_aggregation', () => ({
  __esModule: true,
  default: {
    aggregationCollection: { task: null, level: 0 },
  },
}));

jest.mock('../state/state_debug', () => ({
  __esModule: true,
  default: {},
}));

jest.mock('../state/state_printing', () => ({
  __esModule: true,
  default: {},
}));

jest.mock('../state/state_scan_code', () => ({
  __esModule: true,
  default: {},
}));

jest.mock('../state/state_structure_dm', () => ({
  __esModule: true,
  default: {},
}));

jest.mock('../state/state_version', () => ({
  __esModule: true,
  default: {},
}));

jest.mock('../state/state_write_off', () => ({
  __esModule: true,
  default: {},
}));

jest.mock('./api.config', () => ({
  req: Object.assign((...args) => mockReq(...args), {
    patch: (...args) => mockReqPatch(...args),
  }),
  reqAggr: {},
  reqPrinter: {},
  reqWithoutV2: {},
}));

import apiRequest from './api.request';

describe('apiRequest.patchDM defects_v', () => {
  const taskid = 1359062;
  const dmId = '010460406000301021N4KZP';
  const cachedDmInfo = {
    taskid,
    status: 30,
    weight: 2000,
    aggregate: null,
  };

  beforeEach(() => {
    jest.clearAllMocks();
    mockReqPatch.mockResolvedValue({ status: 200 });
    mockReq.mockResolvedValue({
      data: {
        data: {
          defects: 0,
          verified: 13,
          verified_in_measure_units: 26000,
        },
      },
    });
  });

  it('должен уменьшить verified_in_measure_units на вес кода без aggregate', async () => {
    const status = await apiRequest.patchDM(
      dmId,
      { status: 50, aggregate: null },
      'defects_v',
      taskid,
      cachedDmInfo,
    );

    expect(status).toBe(200);
    expect(mockReq).toHaveBeenCalledWith(`task_count_data/${taskid}`);
    expect(mockReqPatch).toHaveBeenCalledWith(
      `dm/dm?dm_id=${encodeURIComponent(dmId)}`,
      { status: 50, aggregate: null },
    );
    expect(mockReqPatch).toHaveBeenCalledWith(`task_count_data/${taskid}`, {
      defects: 1,
      verified: 12,
    });
    expect(mockReqPatch).toHaveBeenCalledWith(`task_count_data/${taskid}`, {
      verified_in_measure_units: 24000,
    });
  });

  it('не должен вызывать отдельный PATCH веса при коде в агрегате', async () => {
    const dmInAggr = { ...cachedDmInfo, aggregate: 'SSCC-parent' };
    const decrementSpy = jest
      .spyOn(apiRequest, 'decrementWeigth')
      .mockResolvedValue(undefined);

    await apiRequest.patchDM(
      dmId,
      { status: 50, aggregate: null },
      'defects_v',
      taskid,
      dmInAggr,
    );

    const weightPatches = mockReqPatch.mock.calls.filter(
      ([, body]) => body?.verified_in_measure_units !== undefined,
    );
    expect(weightPatches).toHaveLength(0);
    expect(decrementSpy).toHaveBeenCalledWith(dmInAggr);

    decrementSpy.mockRestore();
  });
});
