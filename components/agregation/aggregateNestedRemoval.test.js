import {
  findGroupItemByScanCode,
  isDmInfoHit,
  isEmptyLinkage,
  parentRefFromLookup,
  resolveDirectChildByNestedCode,
  resolveNestedChildInGroup,
} from './aggregateNestedRemoval';

describe('aggregateNestedRemoval', () => {
  const checkSsccOr = dm =>
    dm?.length === 18 ? `00${dm}` : dm;

  const group = [
    { dm: 'CHILD-1', check: false, new: false },
    { dm: '00123456789012345678', check: true, new: false },
  ];

  describe('isEmptyLinkage / isDmInfoHit', () => {
    it('isEmptyLinkage', () => {
      expect(isEmptyLinkage(null)).toBe(true);
      expect(isEmptyLinkage('')).toBe(true);
      expect(isEmptyLinkage('x')).toBe(false);
    });

    it('isDmInfoHit', () => {
      expect(isDmInfoHit({})).toBe(false);
      expect(isDmInfoHit({ dm: 'a' })).toBe(true);
    });
  });

  describe('parentRefFromLookup', () => {
    it('uses aggregate from unit dmInfo', () => {
      expect(parentRefFromLookup({ aggregate: 'PARENT' }, null)).toBe(
        'PARENT',
      );
    });

    it('uses parent_id only from level-0 aggregate row', () => {
      expect(
        parentRefFromLookup(null, { level: 0, parent_id: 'P0' }),
      ).toBe('P0');
      expect(
        parentRefFromLookup(null, { level: 1, parent_id: 'P0' }),
      ).toBe(null);
    });
  });

  describe('findGroupItemByScanCode', () => {
    it('matches direct dm and sscc variant', () => {
      expect(
        findGroupItemByScanCode(group, 'CHILD-1', checkSsccOr),
      ).toEqual(group[0]);
      expect(
        findGroupItemByScanCode(
          group,
          '123456789012345678',
          checkSsccOr,
        ),
      ).toEqual(group[1]);
    });
  });

  describe('resolveDirectChildByNestedCode', () => {
    it('returns null when level <= 0', async () => {
      await expect(
        resolveDirectChildByNestedCode({
          code: 'N',
          level: 0,
          group,
          dmInfo: { aggregate: 'CHILD-1' },
          getAggregationID: jest.fn(),
          checkSsccOr,
        }),
      ).resolves.toBeNull();
    });

    it('resolves child via unit dmInfo aggregate', async () => {
      const child = await resolveDirectChildByNestedCode({
        code: 'NESTED',
        level: 1,
        group,
        dmInfo: { aggregate: 'CHILD-1' },
        getAggregationID: jest.fn(),
        checkSsccOr,
      });
      expect(child?.dm).toBe('CHILD-1');
    });

    it('falls back to getAggregationID at level 0', async () => {
      const getAggregationID = jest.fn().mockResolvedValue({
        parent_id: 'CHILD-1',
      });
      const child = await resolveDirectChildByNestedCode({
        code: 'AGG',
        level: 0,
        group,
        dmInfo: null,
        getAggregationID,
        checkSsccOr,
      });
      expect(child).toBeNull();
    });

    it('resolves child via level-0 aggregate parent_id', async () => {
      const getAggregationID = jest.fn().mockResolvedValue({
        level: 0,
        parent_id: 'CHILD-1',
      });
      const child = await resolveDirectChildByNestedCode({
        code: 'AGG',
        level: 2,
        group,
        dmInfo: {},
        getAggregationID,
        checkSsccOr,
      });
      expect(getAggregationID).toHaveBeenCalledWith('AGG');
      expect(child?.dm).toBe('CHILD-1');
    });
  });

  describe('resolveNestedChildInGroup', () => {
    it('sync resolve from dmInfo aggregate', () => {
      const child = resolveNestedChildInGroup({
        level: 1,
        group,
        dmInfo: { aggregate: 'CHILD-1' },
        checkSsccOr,
      });
      expect(child?.dm).toBe('CHILD-1');
    });
  });
});