import { createScanDeduper, DEDUPE_WINDOW_MS } from './scanDedup';

describe('createScanDeduper', () => {
  beforeEach(() => {
    jest.useFakeTimers();
  });

  afterEach(() => {
    jest.useRealTimers();
  });

  it('должен игнорировать повтор того же dm в окне dedupe', () => {
    const shouldIgnore = createScanDeduper();

    expect(shouldIgnore({ dm: 'code-1' })).toBe(false);

    jest.advanceTimersByTime(500);
    expect(shouldIgnore({ dm: 'code-1' })).toBe(true);
  });

  it('должен пропускать другой dm без задержки', () => {
    const shouldIgnore = createScanDeduper();

    expect(shouldIgnore({ dm: 'code-1' })).toBe(false);
    expect(shouldIgnore({ dm: 'code-2' })).toBe(false);
  });

  it('должен различать одинаковый dm с разными полными tail', () => {
    const shouldIgnore = createScanDeduper();

    expect(
      shouldIgnore({ dm: 'code-1', tail: '\x1D3103000100\x1D93AAAA' }),
    ).toBe(false);
    expect(
      shouldIgnore({ dm: 'code-1', tail: '\x1D3103000200\x1D93AAAA' }),
    ).toBe(false);
  });

  it('должен игнорировать повтор одинакового dm с одинаковым полным tail', () => {
    const shouldIgnore = createScanDeduper();
    const parsed = {
      dm: 'code-1',
      tail: '\x1D93AAAA\x1D3103000100',
    };

    expect(shouldIgnore(parsed)).toBe(false);
    expect(shouldIgnore(parsed)).toBe(true);
  });

  it('должен принимать повтор того же dm после истечения окна', () => {
    const shouldIgnore = createScanDeduper();

    expect(shouldIgnore({ dm: 'code-1' })).toBe(false);
    expect(shouldIgnore({ dm: 'code-1' })).toBe(true);

    jest.advanceTimersByTime(DEDUPE_WINDOW_MS);
    expect(shouldIgnore({ dm: 'code-1' })).toBe(false);
  });
});
