jest.mock('mobx-react-lite', () => ({
  observer: component => component,
}));

jest.mock('../service/state/async_state', () => ({
  __esModule: true,
  default: {
    check_structure_dm: true,
    scan_camera: false,
  },
}));

jest.mock('@react-native-async-storage/async-storage', () =>
  require('@react-native-async-storage/async-storage/jest/async-storage-mock'),
);

jest.mock('react-native-file-logger', () => ({
  FileLogger: { write: jest.fn(), configure: jest.fn() },
  LogLevel: { Info: 0, Error: 1 },
}));

jest.mock('../service/api/api.request', () => ({
  crptStatus: jest.fn(),
  dmInfo: jest.fn(),
  getGtin: jest.fn(),
  getTask: jest.fn(),
  getAggregationID: jest.fn(),
}));

jest.mock('./ResultComponent', () => ({
  ResultComponent: 'ResultComponent',
}));

jest.mock('./ResultAggregate', () => ({
  ResultAggregate: 'ResultAggregate',
}));

jest.mock('./QRScan', () => 'QRScan');

jest.mock('./BroadcastReceiverScaner', () => ({
  BroadcastReceiverScaner: 'BroadcastReceiverScaner',
}));

jest.mock('../UI/GrayInfo', () => ({
  GrayInfo: 'GrayInfo',
}));

jest.mock('../service/state/auto_test_state', () => ({
  __esModule: true,
  default: {
    auto_test: false,
    autoTesting: jest.fn(),
  },
}));

jest.mock('../service/state/state_status', () => ({
  __esModule: true,
  default: {
    status_dm_info: [{ status: 30, info: 'OK' }],
    status_task: [{ status: 1, info: 'Active' }],
  },
}));

jest.mock('../service/state/state_aggregation', () => ({
  __esModule: true,
  default: {
    reg_x_sscc18: /^\d{18}$/,
    reg_x_sscc20: /^\d{20}$/,
    setParameters: jest.fn(),
    createListAgrehate: jest.fn(),
    tasks: null,
    all_product: { measure_unit: 'шт' },
  },
}));

jest.mock('../../style/PublicCss', () => ({
  __esModule: true,
  default: { styles: { containerAgregation: {} } },
}));

jest.mock('../../style/var_style', () => ({
  error: '#ff0000',
  mastBlue: '#0000ff',
  tasksGreen: '#00ff00',
}));

import { finalizeStructureAndCrpt } from './DMInfo';
import state from '../service/state/state';
import apiRequest from '../service/api/api.request';
import async_state from '../service/state/async_state';

const GS = '\x1D';

const WATER_DM_CODE = `0107665585002196215'-fg6wCT9Vql${GS}93dGVz`;
const SSCC_18 = '123456789012345678';
const KITU_CODE = 'INTERNAL-KITU-NOT-GS1';

describe('DMInfo.finalizeStructureAndCrpt', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    state.resetStructureDm();
    async_state.check_structure_dm = true;
    apiRequest.crptStatus.mockResolvedValue('INTRODUCED');
  });

  it('должен вызвать crptStatus один раз для eligible-кода (MARKING без задания)', async () => {
    const dm_id = { dm: WATER_DM_CODE.slice(0, 31), all_dm: WATER_DM_CODE, fnc1: false };
    const context = { dbKind: 'missing', task: null };

    await finalizeStructureAndCrpt(dm_id, context);

    expect(apiRequest.crptStatus).toHaveBeenCalledTimes(1);
    expect(apiRequest.crptStatus).toHaveBeenCalledWith(dm_id.dm);
    expect(state.structureDm.flag).toBe(true);
    expect(state.structureDm.dm).toBe(WATER_DM_CODE);
    expect(state.structureDm.identifyResult?.type).toBe('MARKING');
    expect(state.structureDm.crpt).toEqual({
      eligible: true,
      loading: false,
      status: 'INTRODUCED',
      error: null,
    });
  });

  it('должен вызвать crptStatus для SSCC без задания и без записи в БД', async () => {
    const dm_id = { dm: SSCC_18, all_dm: SSCC_18, fnc1: false };
    const context = { dbKind: 'missing', task: null };

    await finalizeStructureAndCrpt(dm_id, context);

    expect(apiRequest.crptStatus).toHaveBeenCalledTimes(1);
    expect(apiRequest.crptStatus).toHaveBeenCalledWith(SSCC_18);
    expect(state.structureDm.flag).toBe(true);
    expect(state.structureDm.identifyResult?.type).toBe('SSCC');
    expect(state.structureDm.crpt).toEqual({
      eligible: true,
      loading: false,
      status: 'INTRODUCED',
      error: null,
    });
  });

  it('должен вызвать crptStatus для КИТУ без задания и без записи в БД', async () => {
    const dm_id = { dm: KITU_CODE, all_dm: KITU_CODE, fnc1: false };
    const context = { dbKind: 'missing', task: null };

    await finalizeStructureAndCrpt(dm_id, context);

    expect(apiRequest.crptStatus).toHaveBeenCalledTimes(1);
    expect(apiRequest.crptStatus).toHaveBeenCalledWith(KITU_CODE);
    expect(state.structureDm.flag).toBe(true);
    expect(state.structureDm.identifyResult?.type).toBe('KITU');
    expect(state.structureDm.crpt.eligible).toBe(true);
    expect(state.structureDm.crpt.loading).toBe(false);
    expect(state.structureDm.crpt.status).toBe('INTRODUCED');
  });

  it('должен открыть панель (flag: true) для найденного КМ (unit)', async () => {
    const task = {
      product: { gtin: '07665585002196' },
      dimensions: { '0': { gtin: '07665585002295' } },
    };
    const dm_id = { dm: WATER_DM_CODE.slice(0, 31), all_dm: WATER_DM_CODE, fnc1: false };
    const context = { dbKind: 'unit', task };

    await finalizeStructureAndCrpt(dm_id, context);

    expect(state.structureDm.flag).toBe(true);
    expect(state.structureDm.dm).toBe(WATER_DM_CODE);
    expect(state.structureDm.identifyResult?.type).toBe('DM');
    expect(apiRequest.crptStatus).toHaveBeenCalledTimes(1);
  });

  it('должен открыть панель для агрегата (KIGU)', async () => {
    const kiguCode = `0107665585002295215KIGU000000001${GS}93dGVz`;
    const task = {
      product: { gtin: '07665585002196' },
      dimensions: { '0': { gtin: '07665585002295' } },
    };
    const dm_id = { dm: kiguCode.slice(0, 31), all_dm: kiguCode, fnc1: false };
    const context = { dbKind: 'aggregate', task };

    await finalizeStructureAndCrpt(dm_id, context);

    expect(state.structureDm.flag).toBe(true);
    expect(state.structureDm.identifyResult?.type).toBe('KIGU');
    expect(apiRequest.crptStatus).toHaveBeenCalledTimes(1);
  });

  it('должен открыть панель для отсутствующего в БД GS1-кода', async () => {
    const dm_id = { dm: WATER_DM_CODE.slice(0, 31), all_dm: WATER_DM_CODE, fnc1: false };
    const context = { dbKind: 'missing', task: null };

    await finalizeStructureAndCrpt(dm_id, context);

    expect(state.structureDm.flag).toBe(true);
    expect(state.structureDm.identifyResult?.type).toBe('MARKING');
    expect(state.structureDm.identifyResult?.confidence).toBe('fallback');
  });

  it('не должен обновлять store если check_structure_dm выключен', async () => {
    async_state.check_structure_dm = false;
    state.resetStructureDm();
    const dm_id = { dm: WATER_DM_CODE.slice(0, 31), all_dm: WATER_DM_CODE, fnc1: false };

    await finalizeStructureAndCrpt(dm_id, { dbKind: 'missing', task: null });

    expect(state.structureDm.flag).toBe(false);
    expect(state.structureDm.dm).toBeNull();
    expect(state.structureDm.identifyResult).toBeNull();
    expect(apiRequest.crptStatus).not.toHaveBeenCalled();
  });

  it('должен записать ошибку ЦРПТ при сбое crptStatus', async () => {
    apiRequest.crptStatus.mockRejectedValue(new Error('network'));
    const dm_id = { dm: WATER_DM_CODE.slice(0, 31), all_dm: WATER_DM_CODE, fnc1: false };

    await finalizeStructureAndCrpt(dm_id, { dbKind: 'missing', task: null });

    expect(state.structureDm.crpt).toEqual({
      eligible: true,
      loading: false,
      status: '',
      error: 'Не удалось получить статус из ЦРПТ',
    });
  });
});
