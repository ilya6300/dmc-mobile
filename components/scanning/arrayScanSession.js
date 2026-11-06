import state_scan_code from '../service/state/state_scan_code';

export const ARRAY_CODE_SESSION_STALE_MS = 5000;

/**
 * Коды для массового scanFunc: DataMatrix и типичные КМ, если тип с камеры неточный.
 * @param {{ value?: string | null, type?: string }} code
 */
export const shouldDispatchArrayScanCode = code => {
  if (code?.value == null) {
    return false;
  }
  const type = String(code.type ?? '').toLowerCase();
  if (type === 'ean-13' || type === 'ean_13') {
    return false;
  }
  if (type === 'data-matrix' || type.includes('matrix')) {
    return true;
  }
  const raw = String(code.value);
  if (raw.startsWith('01') && raw.length >= 20) {
    return true;
  }
  return type === 'unknown' || type === '';
};

/** Коды для одиночного скана (контроль печати агрегата: SSCC, Code128, QR). */
export const shouldDispatchSingleScanCode = code => {
  if (code?.value == null) {
    return false;
  }
  const type = String(code.type ?? '').toLowerCase();
  if (type === 'ean-13' || type === 'ean_13') {
    return false;
  }
  if (type === 'data-matrix' || type.includes('matrix')) {
    return true;
  }
  if (type === 'code-128' || type.includes('128') || type === 'qr') {
    return true;
  }
  const raw = String(code.value).trim();
  if (/^00?\d{18,20}$/.test(raw) || /^\d{18,20}$/.test(raw)) {
    return true;
  }
  if (raw.startsWith('01') && raw.length >= 20) {
    return true;
  }
  return type === 'unknown' || type === '';
};

/**
 * Обновляет сессии кодов в кадре; для новых dm один раз вызывает scanFunc.
 * @param {import('react-native-vision-camera').Code[]} codes
 * @param {Map<string, { lastSeenAt: number, parsed: object }>} sessionByDm
 * @param {(parsed: object) => void} scanFunc
 * @param {number} now
 * @param {Map<string, object>} [parsedByRaw] кэш разбора без повторного scaningCode (у него побочные эффекты MobX)
 */
export const touchArrayCodeSessionsFromFrame = (
  codes,
  sessionByDm,
  scanFunc,
  now = Date.now(),
  parsedByRaw = new Map(),
) => {
  const seenDm = new Set();
  codes.forEach(code => {
    if (!shouldDispatchArrayScanCode(code)) {
      return;
    }
    const raw = String(code.value);
    let parsed = parsedByRaw.get(raw);
    if (!parsed) {
      parsed = state_scan_code.scaningCode(raw);
      parsedByRaw.set(raw, parsed);
    }
    const dm = parsed?.dm;
    if (!dm || seenDm.has(dm)) {
      return;
    }
    seenDm.add(dm);
    const existing = sessionByDm.get(dm);
    if (existing) {
      existing.lastSeenAt = now;
      existing.parsed = parsed;
      return;
    }
    sessionByDm.set(dm, { lastSeenAt: now, parsed });
    scanFunc(parsed);
  });
};

/**
 * Удаляет коды, не попадавшие в кадр дольше staleMs; возвращает список удалённых dm.
 * @param {Map<string, { lastSeenAt: number }>} sessionByDm
 * @param {number} staleMs
 * @param {number} now
 * @returns {string[]}
 */
export const pruneStaleArrayCodeSessions = (
  sessionByDm,
  staleMs = ARRAY_CODE_SESSION_STALE_MS,
  now = Date.now(),
) => {
  const removed = [];
  for (const [dm, entry] of sessionByDm) {
    if (now - entry.lastSeenAt > staleMs) {
      sessionByDm.delete(dm);
      removed.push(dm);
    }
  }
  return removed;
};
