export const DEDUPE_WINDOW_MS = 2000;

export const createScanDeduper = () => {
  const lastScan = { code: '', time: 0 };
  return parsed => {
    const now = Date.now();
    const fullCode = `${parsed?.dm ?? ''}${
      parsed?.tail && parsed.tail !== 'null' ? parsed.tail : ''
    }`;
    if (
      fullCode === lastScan.code &&
      now - lastScan.time < DEDUPE_WINDOW_MS
    ) {
      return true;
    }
    lastScan.code = fullCode;
    lastScan.time = now;
    return false;
  };
};
