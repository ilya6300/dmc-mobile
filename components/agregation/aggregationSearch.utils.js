export const isEmptyParentRef = value =>
  value === null || value === undefined || value === '';

export const isDmInfoHit = dm =>
  dm !== undefined && dm !== null && JSON.stringify(dm) !== '{}';

export const resolveChainStartIdFromUnit = dmRow => {
  if (!isDmInfoHit(dmRow)) {
    return { kind: 'missing' };
  }
  if (isEmptyParentRef(dmRow.aggregate)) {
    return { kind: 'not_in_aggregate' };
  }
  return { kind: 'chain', startId: dmRow.aggregate };
};

export const resolveChainStartIdFromAggregate = aggrRow => {
  if (!aggrRow?.unit_id) {
    return { kind: 'missing' };
  }
  return { kind: 'chain', startId: aggrRow.unit_id };
};

const stripLeadingZeros = value => String(value).replace(/^00/g, '');

export const codeMatchesRow = (scannedCode, rowCode) => {
  if (!scannedCode || !rowCode) {
    return false;
  }
  const a = String(scannedCode).trim();
  const b = String(rowCode).trim();
  if (a === b) {
    return true;
  }
  if (`00${a}` === b || a === `00${b}`) {
    return true;
  }
  if (stripLeadingZeros(a) === stripLeadingZeros(b)) {
    return true;
  }
  return false;
};

export const findRowIndexByScan = (rows, scannedDm, allDm) => {
  const candidates = [scannedDm, allDm].filter(Boolean);
  for (let i = 0; i < rows.length; i++) {
    const row = rows[i];
    for (const candidate of candidates) {
      if (codeMatchesRow(candidate, row.code)) {
        return i;
      }
    }
  }
  return -1;
};
