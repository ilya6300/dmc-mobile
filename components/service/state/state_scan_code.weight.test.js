const GS = '\x1D';

jest.mock('mobx', () => ({
  makeAutoObservable: jest.fn(),
  runInAction: callback => callback(),
}));
jest.mock('react-native', () => ({
  Dimensions: { get: () => ({ width: 400, height: 800 }) },
}));
jest.mock('@react-native-async-storage/async-storage', () => ({
  getItem: jest.fn(),
}));
jest.mock('react-native-file-logger', () => ({
  FileLogger: {},
  LogLevel: {},
}));
jest.mock('../api/api.request', () => ({}));
jest.mock('./state_debug', () => ({
  accumulator: 0,
  addRowDebugAction: jest.fn(),
}));
jest.mock('./async_state', () => ({
  aggr_tipografiya: false,
}));
jest.mock('./state_status', () => ({
  setParametersStatusCode: jest.fn(),
}));
jest.mock('./state_aggregation', () => ({
  reg_x_sscc18: /^\d{18}$/,
  reg_x_sscc20: /^\d{20}$/,
  aggregationCollection: {},
}));
jest.mock('../utils/task.utils', () => ({
  productsFromTheTask: jest.fn(),
}));
jest.mock('../utils/data.utils', () => ({
  isDateValid: jest.fn(),
}));
jest.mock('../../../style/var_style', () => ({
  error: 'red',
  mastBlue: 'blue',
  tasksGreen: 'green',
}));

import state from './state';
import stateAggregation from './state_aggregation';
import stateScanCode from './state_scan_code';

describe('state_scan_code: весовой GS1 tail', () => {
  beforeEach(() => {
    state.device_tsd = true;
    jest.spyOn(state, 'visibleMessageServer').mockResolvedValue(undefined);
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  it('сохраняет полный tail и порядок сегментов, когда вес расположен между 93 и 91', () => {
    const base = '010123456789012321SERIAL';
    const fullCode = `${base}${GS}93ABCD${GS}3104001230${GS}91WXYZ`;

    const result = stateScanCode.scaningCode({
      value: fullCode,
      fnc1: true,
    });

    expect(result).toEqual({
      dm: base,
      tail: `${GS}93ABCD${GS}3104001230${GS}91WXYZ`,
      all_dm: fullCode,
      fnc1: true,
    });
  });

  it('оставляет GS17 в dm и отделяет только криптохвост reg_x_tail (3103)', () => {
    const base = '010123456789012321SERIAL';
    const expiry = `${GS}17271231`;
    const cryptoTail = `${GS}3103000800`;
    const fullCode = `${base}${expiry}${cryptoTail}`;

    const result = stateScanCode.scaningCode({
      value: fullCode,
      fnc1: true,
    });

    expect(result).toEqual({
      dm: `${base}${expiry}`,
      tail: cryptoTail,
      all_dm: fullCode,
      fnc1: true,
    });
  });

  it.each(['91ABCD', '92CRYPTO', '93SIGN', '8005123456'])(
    'сохраняет прежний tail, начинающийся с %s',
    segment => {
      const base = '010123456789012321SERIAL';
      const tail = `${GS}${segment}${GS}3103000800`;

      const result = stateScanCode.scaningCode({
        value: `${base}${tail}`,
        fnc1: true,
      });

      expect(result.dm).toBe(base);
      expect(result.tail).toBe(tail);
      expect(result.all_dm).toBe(`${base}${tail}`);
      expect(result.fnc1).toBe(true);
    },
  );

  it('сохраняет FNC1 и удаляет только AIM-префикс ]d2', () => {
    const base = '010123456789012321SERIAL';
    const expiry = `${GS}17271231`;
    const cryptoTail = `${GS}3103000800`;
    const fullCode = `${base}${expiry}${cryptoTail}`;

    const result = stateScanCode.scaningCode({
      value: `]d2${fullCode}`,
    });

    expect(result).toEqual({
      dm: `${base}${expiry}`,
      tail: cryptoTail,
      all_dm: fullCode,
      fnc1: true,
    });
  });

  it('не отделяет tail без криптохвоста (11/24 остаются в dm)', () => {
    const fullCode = `01246006995024981000293${GS}112610122100205${GS}24011244`;

    const result = stateScanCode.scaningCode({
      value: fullCode,
      fnc1: true,
    });

    expect(result).toEqual({
      dm: fullCode,
      tail: 'null',
      all_dm: fullCode,
      fnc1: true,
    });
    expect(stateScanCode.scan_dm).toBe(fullCode);
  });

  it('выделяет tail, начинающийся с любого поддерживаемого AI 3100–3105', () => {
    const base = '010123456789012321SERIAL';

    for (let decimalPlaces = 0; decimalPlaces <= 5; decimalPlaces++) {
      const tail = `${GS}310${decimalPlaces}000123${GS}93ABCD`;
      const result = stateScanCode.scaningCode({
        value: `${base}${tail}`,
        fnc1: true,
      });

      expect(result.dm).toBe(base);
      expect(result.tail).toBe(tail);
    }
  });

  it('не обрезает AI-подобные цифры внутри serial до физического GS', () => {
    const base = '010123456789012321SER3103000123IAL';
    const tail = `${GS}93ABCD`;

    const result = stateScanCode.scaningCode({
      value: `${base}${tail}`,
      fnc1: true,
    });

    expect(result.dm).toBe(base);
    expect(result.tail).toBe(tail);
  });

  it('повторные проверки одного кода не зависят от RegExp.lastIndex', () => {
    const fullCode = `BASE${GS}3103000123`;

    expect(state.reg_x_tail.global).toBe(false);
    expect(state.reg_x_tail.test(fullCode)).toBe(true);
    expect(state.reg_x_tail.test(fullCode)).toBe(true);

    const first = stateScanCode.scaningCode({ value: fullCode, fnc1: true });
    const second = stateScanCode.scaningCode({ value: fullCode, fnc1: true });

    expect(second).toEqual(first);
  });

  describe('controlScreenAggregate', () => {
    it('принимает точное совпадение полного dm с GS17 tail', async () => {
      const base = '010123456789012321SERIAL';
      const tail = `${GS}17271231${GS}3103000800`;
      stateAggregation.aggregationCollection.aggr_dm = `${base}${tail}`;

      const result = await stateScanCode.controlScreenAggregate({
        dm: base,
        tail,
      });

      expect(result).toEqual({ status: 200 });
      expect(state.visibleMessageServer).not.toHaveBeenCalled();
    });

    it('отклоняет несовпадающий полный код с GS17 tail', async () => {
      const base = '010123456789012321SERIAL';
      stateAggregation.aggregationCollection.aggr_dm =
        `${base}${GS}17271231${GS}3103000800`;

      const result = await stateScanCode.controlScreenAggregate({
        dm: base,
        tail: `${GS}17271230${GS}3103000800`,
      });

      expect(result).toBeUndefined();
      expect(state.visibleMessageServer).toHaveBeenCalledWith(
        true,
        expect.stringContaining('Отсканирован неверный код'),
      );
    });

    it.each([
      `${GS}91ABCD${GS}3103000800`,
      `${GS}92CRYPTO${GS}3103000800`,
      `${GS}93SIGN${GS}3103000800`,
      `${GS}8005123456${GS}3103000800`,
    ])('сохраняет успешный контроль прежнего tail %s', async tail => {
      const base = '010123456789012321SERIAL';
      stateAggregation.aggregationCollection.aggr_dm = `${base}${tail}`;

      const result = await stateScanCode.controlScreenAggregate({
        dm: base,
        tail,
      });

      expect(result).toEqual({ status: 200 });
      expect(state.visibleMessageServer).not.toHaveBeenCalled();
    });

    it('сохраняет успешный контроль кода без tail', async () => {
      const base = '010123456789012321SERIAL';
      stateAggregation.aggregationCollection.aggr_dm = base;

      const result = await stateScanCode.controlScreenAggregate({
        dm: base,
        tail: 'null',
      });

      expect(result).toEqual({ status: 200 });
      expect(state.visibleMessageServer).not.toHaveBeenCalled();
    });
  });
});
