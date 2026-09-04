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

  it('должен принимать повтор того же dm после истечения окна', () => {
    const shouldIgnore = createScanDeduper();

    expect(shouldIgnore({ dm: 'code-1' })).toBe(false);
    expect(shouldIgnore({ dm: 'code-1' })).toBe(true);

    jest.advanceTimersByTime(DEDUPE_WINDOW_MS);
    expect(shouldIgnore({ dm: 'code-1' })).toBe(false);
  });
});
