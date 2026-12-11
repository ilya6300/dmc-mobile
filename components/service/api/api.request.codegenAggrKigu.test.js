const GS = '\x1D';

const BASE_CODE = '0107665585002295215KIGU000000001';
const TASK_1358767 = {
  id: 1358767,
  product: { gtin: '07665585002196' },
  dimensions: {
    '0': { gtin: '07665585002295', name: 'Упаковка', size: 6 },
  },
};

const mockReqAggrPost = jest.fn();
const mockCheckLifeCodeKigu = jest.fn();
const mockSetParametersAggr = jest.fn();
const mockIdentifyCode = jest.fn();
const mockVisibleMessageServer = jest.fn();
const mockSetParametersState = jest.fn();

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
  default: {
    check_structure_dm: true,
  },
}));

jest.mock('../state/auto_test_settings', () => ({
  __esModule: true,
  default: {},
}));

jest.mock('../state/state', () => ({
  __esModule: true,
  default: {
    visibleMessageServer: (...args) => mockVisibleMessageServer(...args),
    setParameters: (...args) => mockSetParametersState(...args),
  },
}));

jest.mock('../state/state_sets', () => ({
  __esModule: true,
  default: {},
}));

jest.mock('../../agregation/aggregationBuild.utils', () => ({
  shouldUseGroupParentForBuild: jest.fn(),
}));

jest.mock('../state/state_aggregation', () => ({
  __esModule: true,
  default: {
    data_kigu: null,
    aggregationCollection: {
      task: 1358767,
      level: 0,
    },
    tasks: null,
    structure_list_aggregation: {
      0: { verified: 0 },
    },
    checkLifeCodeKigu: (...args) => mockCheckLifeCodeKigu(...args),
    setParameters: (...args) => mockSetParametersAggr(...args),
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
  default: {
    identifyCode: (...args) => mockIdentifyCode(...args),
  },
}));

jest.mock('../state/state_version', () => ({
  __esModule: true,
  default: {},
}));

jest.mock('../state/state_write_off', () => ({
  __esModule: true,
  default: {},
}));

const mockReqPost = jest.fn();

jest.mock('./api.config', () => ({
  reqAggr: {
    post: (...args) => mockReqAggrPost(...args),
  },
  req: {
    post: (...args) => mockReqPost(...args),
  },
  reqPrinter: {},
  reqWithoutV2: {},
}));

import apiRequest from './api.request';
import async_state from '../state/async_state';
import state_aggregation from '../state/state_aggregation';

describe('apiRequest.codegenAggrKigu', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    state_aggregation.data_kigu = null;
    state_aggregation.aggregationCollection = {
      task: 1358767,
      level: 0,
    };
    state_aggregation.tasks = TASK_1358767;
    async_state.check_structure_dm = true;

    mockCheckLifeCodeKigu.mockResolvedValue('active');
    apiRequest.getAggregationID = jest.fn();
    apiRequest.updateCountAggrPrinting = jest.fn().mockResolvedValue(undefined);
  });

  it('должен сохранить baseCode в data_kigu и вернуть baseCode для валидного КИГУ с dm_93', async () => {
    const dm_93 = '93dGVz';
    mockReqAggrPost.mockResolvedValue({
      data: { data: { code: BASE_CODE } },
    });
    apiRequest.getAggregationID.mockResolvedValue({
      dm_93,
      dm_91: '',
      dm_92: null,
    });
    mockIdentifyCode.mockReturnValue({
      valid: true,
      type: 'KIGU',
      error: null,
    });

    const result = await apiRequest.codegenAggrKigu();

    expect(result).toBe(BASE_CODE);
    expect(mockReqAggrPost).toHaveBeenCalledTimes(1);
    expect(mockReqAggrPost).toHaveBeenCalledWith(
      `codegen/kigu?task_id=${state_aggregation.aggregationCollection.task}`,
    );
    expect(apiRequest.getAggregationID).toHaveBeenCalledWith(BASE_CODE);
    expect(mockIdentifyCode).toHaveBeenCalledWith(`${BASE_CODE}${GS}${dm_93}`, {
      dbKind: 'aggregate',
      task: TASK_1358767,
    });
    expect(mockSetParametersAggr).toHaveBeenCalledWith('data_kigu', BASE_CODE);
    expect(mockVisibleMessageServer).not.toHaveBeenCalled();
  });

  it('должен вызвать identifyCode с собранным fullCode для dm_91+dm_92 без префиксов в БД', async () => {
    const dm_91 = 'ABC12';
    const dm_92 = 'XYZ34';
    const expectedFullCode = `${BASE_CODE}${GS}91${dm_91}${GS}92${dm_92}`;

    mockReqAggrPost.mockResolvedValue({
      data: { data: { code: BASE_CODE } },
    });
    apiRequest.getAggregationID.mockResolvedValue({
      dm_93: '',
      dm_91,
      dm_92,
    });
    mockIdentifyCode.mockReturnValue({
      valid: true,
      type: 'KIGU',
      error: null,
    });

    const result = await apiRequest.codegenAggrKigu();

    expect(result).toBe(BASE_CODE);
    expect(mockIdentifyCode).toHaveBeenCalledWith(expectedFullCode, {
      dbKind: 'aggregate',
      task: TASK_1358767,
    });
    expect(mockSetParametersAggr).toHaveBeenCalledWith('data_kigu', BASE_CODE);
  });

  it('должен показать ошибку, не устанавливать data_kigu и запросить следующий КИГУ при невалидной структуре', async () => {
    const invalidBaseCode = '0107665585002295215INVALID00001';
    const validBaseCode = '0107665585002295215KIGU000000002';
    const errorMessage = 'Неверная структура GS1';

    mockReqAggrPost
      .mockResolvedValueOnce({
        data: { data: { code: invalidBaseCode } },
      })
      .mockResolvedValueOnce({
        data: { data: { code: validBaseCode } },
      });
    apiRequest.getAggregationID
      .mockResolvedValueOnce({
        dm_93: '93dGVz',
        dm_91: '',
        dm_92: null,
      })
      .mockResolvedValueOnce({
        dm_93: '93dGVz',
        dm_91: '',
        dm_92: null,
      });
    mockIdentifyCode
      .mockReturnValueOnce({
        valid: false,
        error: errorMessage,
      })
      .mockReturnValueOnce({
        valid: true,
        type: 'KIGU',
        error: null,
      });

    const result = await apiRequest.codegenAggrKigu();

    expect(mockReqAggrPost).toHaveBeenCalledTimes(2);
    expect(mockVisibleMessageServer).toHaveBeenCalledTimes(1);
    expect(mockVisibleMessageServer).toHaveBeenCalledWith(true, errorMessage);
    expect(mockSetParametersAggr).not.toHaveBeenCalledWith(
      'data_kigu',
      invalidBaseCode,
    );
    expect(mockSetParametersAggr).toHaveBeenCalledWith('data_kigu', validBaseCode);
    expect(result).toBe(validBaseCode);
  });

  it('должен отклонять невалидный КИГУ даже при check_structure_dm = false', async () => {
    async_state.check_structure_dm = false;

    const invalidBaseCode = '0107665585002295215INVALID00001';
    const validBaseCode = '0107665585002295215KIGU000000002';

    mockReqAggrPost
      .mockResolvedValueOnce({
        data: { data: { code: invalidBaseCode } },
      })
      .mockResolvedValueOnce({
        data: { data: { code: validBaseCode } },
      });
    apiRequest.getAggregationID
      .mockResolvedValueOnce({
        dm_93: '93dGVz',
        dm_91: '',
        dm_92: null,
      })
      .mockResolvedValueOnce({
        dm_93: '93dGVz',
        dm_91: '',
        dm_92: null,
      });
    mockIdentifyCode
      .mockReturnValueOnce({
        valid: false,
        error: 'Невалидная структура КИГУ',
      })
      .mockReturnValueOnce({
        valid: true,
        type: 'KIGU',
        error: null,
      });

    const result = await apiRequest.codegenAggrKigu();

    expect(mockReqAggrPost).toHaveBeenCalledTimes(2);
    expect(mockVisibleMessageServer).toHaveBeenCalledWith(
      true,
      'Невалидная структура КИГУ',
    );
    expect(mockSetParametersAggr).not.toHaveBeenCalledWith(
      'data_kigu',
      invalidBaseCode,
    );
    expect(mockSetParametersAggr).toHaveBeenCalledWith('data_kigu', validBaseCode);
    expect(result).toBe(validBaseCode);
  });
});

describe('apiRequest.codegenAggrUnique', () => {
  const AGG_CODE = '0107665585002295215UNIQ00001';

  beforeEach(() => {
    jest.clearAllMocks();
    state_aggregation.structure_list_aggregation = {
      0: { verified: 2 },
    };
  });

  it('должен вернуть строку кода при успешном ответе', async () => {
    mockReqPost.mockResolvedValue({
      data: { data: { code: AGG_CODE } },
    });

    const result = await apiRequest.codegenAggrUnique(1, 0, 100, 0, 6);

    expect(result).toBe(AGG_CODE);
    expect(mockReqPost).toHaveBeenCalledTimes(1);
  });

  it('должен вернуть { status: 404 } при отсутствии КИГУ в БД', async () => {
    mockReqPost.mockRejectedValue({
      response: {
        status: 404,
        data: {
          message: 'Нет подходящих КИГУ в БД для этого задания',
        },
      },
    });

    const result = await apiRequest.codegenAggrUnique(1, 0, 100, 0, 6);

    expect(result).toEqual({ status: 404 });
  });

  it('должен вернуть undefined при сетевой ошибке', async () => {
    mockReqPost.mockRejectedValue({
      code: 'ERR_NETWORK',
      message: 'Network Error',
    });

    const result = await apiRequest.codegenAggrUnique(1, 0, 100, 0, 6);

    expect(result).toBeUndefined();
  });
});
