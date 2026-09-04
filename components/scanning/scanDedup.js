export const DEDUPE_WINDOW_MS = 2000;

export const createScanDeduper = () => {
  const lastScan = { dm: '', time: 0 };
  return parsed => {
    const now = Date.now();
    if (
      parsed?.dm === lastScan.dm &&
      now - lastScan.time < DEDUPE_WINDOW_MS
    ) {
      return true;
    }
    lastScan.dm = parsed?.dm ?? '';
    lastScan.time = now;
    return false;
  };
};
