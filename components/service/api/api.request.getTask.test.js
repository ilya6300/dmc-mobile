const mockReq = jest.fn();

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
    version_server: '',
  },
}));

jest.mock('../state/state_aggregation', () => ({
  __esModule: true,
  default: {},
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
  req: (...args) => mockReq(...args),
  reqAggr: {},
  reqPrinter: {},
  reqWithoutV2: {},
}));

import apiRequest from './api.request';
import state from '../state/state';

describe('apiRequest.getTask', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    state.version_server = '';
  });

  it('должен вызывать tasks/list при version_server с 1047 и вернуть response[0]', async () => {
    state.version_server = '1.0.1047';
    const taskItem = { taskid: 42, product: { name: 'Test' } };
    mockReq.mockResolvedValue({
      status: 200,
      data: {
        data: {
          response: [taskItem, { taskid: 99 }],
        },
      },
    });

    const result = await apiRequest.getTask(42);

    expect(mockReq).toHaveBeenCalledTimes(1);
    expect(mockReq).toHaveBeenCalledWith(
      'tasks/list?tasks=42&size=100&number=0&view=card',
    );
    expect(result).toEqual(taskItem);
  });

  it('должен вызывать tasks/unified_query без 1047 в version_server и вернуть response[0]', async () => {
    state.version_server = '2.0.1000';
    const taskItem = { taskid: 7, product: { name: 'Unified' } };
    mockReq.mockResolvedValue({
      status: 200,
      data: {
        data: {
          response: [taskItem],
        },
      },
    });

    const result = await apiRequest.getTask(7);

    expect(mockReq).toHaveBeenCalledTimes(1);
    expect(mockReq).toHaveBeenCalledWith('tasks/unified_query?tasks=7');
    expect(result).toEqual(taskItem);
  });
});
