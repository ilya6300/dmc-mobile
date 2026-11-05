jest.mock('../service/state/state_scan_code', () => ({
  __esModule: true,
  default: {
    scaningCode: jest.fn(value => ({
      dm: `parsed-${value}`,
      tail: 'null',
      all_dm: value,
      fnc1: false,
    })),
  },
}));

import state_scan_code from '../service/state/state_scan_code';
import {
  ARRAY_CODE_SESSION_STALE_MS,
  pruneStaleArrayCodeSessions,
  shouldDispatchArrayScanCode,
  touchArrayCodeSessionsFromFrame,
} from './arrayScanSession';

describe('arrayScanSession', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('calls scanFunc immediately on first detection', () => {
    const sessions = new Map();
    const scanFunc = jest.fn();
    const codes = [{ value: 'code-a', type: 'data-matrix' }];
    touchArrayCodeSessionsFromFrame(codes, sessions, scanFunc, 1000);
    expect(scanFunc).toHaveBeenCalledTimes(1);
    expect(scanFunc).toHaveBeenCalledWith(
      expect.objectContaining({ dm: 'parsed-code-a' }),
    );
    expect(sessions.has('parsed-code-a')).toBe(true);
  });

  it('does not call scanFunc or scaningCode again while session is active', () => {
    const sessions = new Map();
    const parsedByRaw = new Map();
    const scanFunc = jest.fn();
    const codes = [{ value: 'code-a', type: 'data-matrix' }];
    touchArrayCodeSessionsFromFrame(codes, sessions, scanFunc, 1000, parsedByRaw);
    touchArrayCodeSessionsFromFrame(codes, sessions, scanFunc, 1500, parsedByRaw);
    expect(scanFunc).toHaveBeenCalledTimes(1);
    expect(state_scan_code.scaningCode).toHaveBeenCalledTimes(1);
  });

  it('allows new scanFunc after session TTL', () => {
    const sessions = new Map();
    const scanFunc = jest.fn();
    const codes = [{ value: 'code-a', type: 'data-matrix' }];
    touchArrayCodeSessionsFromFrame(codes, sessions, scanFunc, 1000);
    pruneStaleArrayCodeSessions(
      sessions,
      ARRAY_CODE_SESSION_STALE_MS,
      1000 + ARRAY_CODE_SESSION_STALE_MS + 1,
    );
    touchArrayCodeSessionsFromFrame(codes, sessions, scanFunc, 7000);
    expect(scanFunc).toHaveBeenCalledTimes(2);
  });

  it('pruneStaleArrayCodeSessions returns removed dm keys', () => {
    const sessions = new Map();
    sessions.set('a', { lastSeenAt: 0, parsed: {} });
    sessions.set('b', { lastSeenAt: 9000, parsed: {} });
    const removed = pruneStaleArrayCodeSessions(
      sessions,
      ARRAY_CODE_SESSION_STALE_MS,
      10000,
    );
    expect(removed).toEqual(['a']);
    expect(sessions.has('b')).toBe(true);
  });

  it('dispatches when camera omits type but value is GS1 DM', () => {
    const sessions = new Map();
    const scanFunc = jest.fn();
    const codes = [
      { value: '0107665585002196215ABCDEF', type: undefined },
    ];
    expect(shouldDispatchArrayScanCode(codes[0])).toBe(true);
    touchArrayCodeSessionsFromFrame(codes, sessions, scanFunc, 1000);
    expect(scanFunc).toHaveBeenCalledTimes(1);
  });
});
