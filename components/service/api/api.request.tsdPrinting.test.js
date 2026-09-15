const mockReqPrinterPost = jest.fn();
const mockVisibleMessageServer = jest.fn();
const mockSetPrintingInProgress = jest.fn();
const mockAddRowDebugAction = jest.fn();

jest.mock('axios', () => ({
  __esModule: true,
  default: {
    isAxiosError: jest.fn(),
  },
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
    server: 'http://print-host',
    port_print_station: 9100,
  },
}));

jest.mock('../state/auto_test_settings', () => ({
  __esModule: true,
  default: {},
}));

jest.mock('../state/state', () => ({
  __esModule: true,
  default: {
    printing_in_progress: true,
    visibleMessageServer: (...args) => mockVisibleMessageServer(...args),
    setPrintingInProgress: (...args) => mockSetPrintingInProgress(...args),
  },
}));

jest.mock('../state/state_aggregation', () => ({
  __esModule: true,
  default: {
    aggregationCollection: {
      printing_date: {
        template_str: {
          template: 'default-template',
        },
      },
    },
  },
}));

jest.mock('../state/state_debug', () => ({
  __esModule: true,
  default: {
    addRowDebugAction: (...args) => mockAddRowDebugAction(...args),
  },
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
  req: {},
  reqAggr: {},
  reqPrinter: {
    post: (...args) => mockReqPrinterPost(...args),
  },
  reqWithoutV2: {},
}));

import apiRequest from './api.request';
import state from '../state/state';

describe('apiRequest.tsdPrinting', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    state.printing_in_progress = true;
  });

  it('не должен вызывать reqPrinter.post при пустом host и показать «Нет связи с принтером»', async () => {
    const print = {
      setting_printer: {
        host: '',
      },
    };

    await apiRequest.tsdPrinting(print);

    expect(mockReqPrinterPost).not.toHaveBeenCalled();
    expect(mockVisibleMessageServer).toHaveBeenCalledWith(
      false,
      'Нет связи с принтером',
      'error',
    );
    expect(mockSetPrintingInProgress).toHaveBeenCalledWith(false);
  });
});
