const WEIGHT_AI_RE = /^310([0-5])/;

const emptyResult = {
  found: false,
  valid: true,
  ai: null,
  decimalPlaces: null,
  rawN6: null,
  grams: null,
  error: null,
};

export const parseGs1Weight = source => {
  const segments = String(source ?? '').split('\x1D');
  const candidates = segments.filter(segment => WEIGHT_AI_RE.test(segment));

  if (candidates.length === 0) {
    return { ...emptyResult };
  }

  if (candidates.length > 1) {
    return {
      ...emptyResult,
      found: true,
      valid: false,
      error: 'MULTIPLE_WEIGHT_AI',
    };
  }

  const segment = candidates[0];
  const ai = segment.slice(0, 4);
  const decimalPlaces = Number(ai[3]);

  if (!/^310[0-5]\d{6}$/.test(segment)) {
    return {
      ...emptyResult,
      found: true,
      valid: false,
      ai,
      decimalPlaces,
      error: 'INVALID_LENGTH',
    };
  }

  const rawN6 = segment.slice(4);
  const rawValue = Number(rawN6);
  const divisor = 10 ** decimalPlaces;
  const gramsNumerator = rawValue * 1000;

  if (gramsNumerator % divisor !== 0) {
    return {
      ...emptyResult,
      found: true,
      valid: false,
      ai,
      decimalPlaces,
      rawN6,
      error: 'NON_INTEGER_GRAMS',
    };
  }

  return {
    found: true,
    valid: true,
    ai,
    decimalPlaces,
    rawN6,
    grams: gramsNumerator / divisor,
    error: null,
  };
};
