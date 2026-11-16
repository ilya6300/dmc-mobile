export const isEmptyLinkage = value =>
  value === null || value === undefined || value === '';

export const isDmInfoHit = dm =>
  dm !== undefined && dm !== null && JSON.stringify(dm) !== '{}';

/**
 * @param {unknown} dmRow unit dmInfo
 * @param {unknown} aggrRow getAggregationID row (scanned aggregate)
 */
export const parentRefFromLookup = (dmRow, aggrRow) => {
  if (isDmInfoHit(dmRow) && !isEmptyLinkage(dmRow.aggregate)) {
    return dmRow.aggregate;
  }
  if (
    aggrRow &&
    aggrRow.level === 0 &&
    !isEmptyLinkage(aggrRow.parent_id)
  ) {
    return aggrRow.parent_id;
  }
  return null;
};

/**
 * @param {Array<{ dm?: string }>} group
 * @param {string} code parent ref or scan code to match group.dm
 * @param {(dm: string) => string} checkSsccOr
 */
export const findGroupItemByScanCode = (group, code, checkSsccOr) => {
  if (!code || !group?.length) {
    return null;
  }
  return (
    group.find(
      g => g.dm === code || g.dm === checkSsccOr(code),
    ) ?? null
  );
};

/**
 * @param {{
 *   code: string,
 *   level: number,
 *   group: Array<{ dm?: string }>,
 *   dmInfo?: unknown,
 *   getAggregationID: (id: string) => Promise<unknown>,
 *   checkSsccOr: (dm: string) => string,
 * }} params
 */
export const resolveDirectChildByNestedCode = async ({
  code,
  level,
  group,
  dmInfo,
  getAggregationID,
  checkSsccOr,
}) => {
  if (level <= 0 || !code) {
    return null;
  }

  let parentRef = null;
  if (isDmInfoHit(dmInfo)) {
    parentRef = parentRefFromLookup(dmInfo, null);
  }
  if (isEmptyLinkage(parentRef)) {
    const aggrRow = await getAggregationID(code);
    if (aggrRow) {
      parentRef = parentRefFromLookup(null, aggrRow);
    }
  }
  if (isEmptyLinkage(parentRef)) {
    return null;
  }
  return findGroupItemByScanCode(group, parentRef, checkSsccOr);
};

/**
 * Sync overlay helper: direct group child for nested scan from loaded dmInfo / aggregate row.
 * @param {{
 *   level: number,
 *   group: Array<{ dm?: string }>,
 *   dmInfo?: unknown,
 *   checkSsccOr: (dm: string) => string,
 * }} params
 */
export const resolveNestedChildInGroup = ({
  level,
  group,
  dmInfo,
  checkSsccOr,
}) => {
  if (level <= 0 || !isDmInfoHit(dmInfo) || !group?.length) {
    return null;
  }
  const unitRef = parentRefFromLookup(dmInfo, null);
  if (!isEmptyLinkage(unitRef)) {
    return findGroupItemByScanCode(group, unitRef, checkSsccOr);
  }
  const aggrRef = parentRefFromLookup(null, dmInfo);
  if (!isEmptyLinkage(aggrRef)) {
    return findGroupItemByScanCode(group, aggrRef, checkSsccOr);
  }
  return null;
};