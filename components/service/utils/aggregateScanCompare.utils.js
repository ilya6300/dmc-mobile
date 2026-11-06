/** Строка отсканированного агрегата для сравнения с aggr_dm (без литерала "null" в хвосте). */
export const formatScannedAggregatePayload = aggr_id => {
  const all = aggr_id?.all_dm;
  if (all != null && all !== '' && String(all) !== 'null') {
    return String(all);
  }
  const dm = String(aggr_id?.dm ?? '');
  const tail = aggr_id?.tail;
  if (tail == null || tail === 'null' || tail === '') {
    return dm;
  }
  return `${dm}${tail}`;
};

/** Нормализация перед сравнением (ведущий GS/FNC1). */
export const normalizeAggregateCompareValue = raw =>
  String(raw ?? '').replace(/^\u001d/, '');

export const aggregateScanMatchesPrinted = (aggr_id, printedDm) => {
  const scanned = normalizeAggregateCompareValue(
    formatScannedAggregatePayload(aggr_id),
  );
  const printed = normalizeAggregateCompareValue(printedDm);
  if (scanned === printed) {
    return true;
  }
  const dm = String(aggr_id?.dm ?? '');
  if (!printed.includes('\u001d') && !printed.includes('')) {
    if (
      dm === printed ||
      `00${dm}` === printed ||
      dm === `00${printed}`
    ) {
      return true;
    }
  }
  return false;
};
