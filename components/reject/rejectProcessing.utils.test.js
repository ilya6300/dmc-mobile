import {
  formatItemCodeShort,
  findItemIndexByScan,
  getReasonLabel,
  rejectTabTitle,
  aggregateCodeLabel,
  countItemsWithCode,
  rejectBuildContentCodes,
  isRejectItemProblem,
} from './rejectProcessing.utils';

describe('rejectProcessing.utils', () => {
  describe('formatItemCodeShort', () => {
    it('hides 01+GTIN+21 prefix', () => {
      const code = '0107665585002196215XgWWXshZgvZR';
      expect(formatItemCodeShort(code)).toBe('...5XgWWXshZgvZR');
    });

    it('returns placeholder for null code', () => {
      expect(formatItemCodeShort(null)).toBe('нет кода');
    });

    it('returns full string when prefix does not match', () => {
      expect(formatItemCodeShort('009999')).toBe('009999');
    });
  });

  describe('getReasonLabel', () => {
    it('maps known reason to Russian', () => {
      expect(getReasonLabel('NOREAD')).toBe(
        'Позицию не прочитали. Код пустой',
      );
    });

    it('falls back to raw reason', () => {
      expect(getReasonLabel('CUSTOM')).toBe('CUSTOM');
    });
  });

  describe('findItemIndexByScan', () => {
    const items = [
      { code: '0107665585002196215XHc%1g-rhbpJ', check: false },
      { code: null, check: false },
      { code: '0107665585002196215XgWWXshZgvZR', check: false },
    ];

    it('matches scanned dm to item code', () => {
      expect(
        findItemIndexByScan(items, '0107665585002196215XgWWXshZgvZR'),
      ).toBe(2);
    });

    it('skips null codes', () => {
      expect(findItemIndexByScan(items, 'NOREAD', null)).toBe(-1);
    });

    it('matches SSCC with leading 00', () => {
      const ssccItems = [{ code: '00123456789012345678', check: false }];
      expect(findItemIndexByScan(ssccItems, '123456789012345678')).toBe(0);
    });
  });

  describe('rejectTabTitle', () => {
    it('uses reason only when unique', () => {
      const rejects = [{ reason: 'NOREAD', created_at: '2026-01-01T10:00:00' }];
      expect(rejectTabTitle(rejects[0], rejects)).toBe(
        'Позицию не прочитали. Код пустой',
      );
    });

    it('appends date on one line when duplicate reasons', () => {
      const rejects = [
        { reason: 'NOREAD', created_at: '2026-01-01T10:00:00' },
        { reason: 'NOREAD', created_at: '2026-01-02T11:00:00' },
      ];
      const date = new Date('2026-01-01T10:00:00').toLocaleString('ru-RU', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      });
      const title = rejectTabTitle(rejects[0], rejects);
      expect(title).toBe(`Позицию не прочитали. Код пустой · ${date}`);
      expect(title).not.toContain('\n');
    });
  });

  describe('countItemsWithCode', () => {
    it('counts only items with non-empty code', () => {
      const items = [
        { code: '0107665585002196215XHc%1g-rhbpJ' },
        { code: null },
        { code: '0107665585002196215XhCl,nu?gk-4' },
        { code: '' },
      ];
      expect(countItemsWithCode(items)).toBe(2);
    });

    it('returns 0 for empty list', () => {
      expect(countItemsWithCode([])).toBe(0);
    });
  });

  describe('aggregateCodeLabel', () => {
    it('prefers aggregate_code', () => {
      expect(
        aggregateCodeLabel({
          aggregate_code: 'A',
          preaggregate_code: 'B',
        }),
      ).toBe('A');
    });

    it('uses preaggregate when aggregate missing', () => {
      expect(
        aggregateCodeLabel({ aggregate_code: null, preaggregate_code: 'B' }),
      ).toBe('B');
    });
  });

  describe('isRejectItemProblem', () => {
    it('returns true for status 50', () => {
      expect(isRejectItemProblem({ status: 50, code: '01', check: false })).toBe(
        true,
      );
    });

    it('returns true for live_status 50', () => {
      expect(
        isRejectItemProblem({ live_status: 50, code: '01', check: false }),
      ).toBe(true);
    });

    it('returns true when parent exists', () => {
      expect(
        isRejectItemProblem({
          live_parent_id: 'PARENT',
          code: '01',
          check: false,
        }),
      ).toBe(true);
    });

    it('returns true when code missing', () => {
      expect(isRejectItemProblem({ code: null, check: false })).toBe(true);
    });

    it('returns false when checked', () => {
      expect(isRejectItemProblem({ status: 50, check: true })).toBe(false);
    });

    it('returns false for normal verified row', () => {
      expect(
        isRejectItemProblem({
          code: '0101',
          status: 30,
          live_status: 30,
          check: false,
        }),
      ).toBe(false);
    });
  });

  describe('rejectBuildContentCodes', () => {
    it('maps only items with non-empty code', () => {
      const items = [
        { code: '0101', position: 0 },
        { code: null, position: 1 },
        { code: '', position: 2 },
        { code: '0102', position: 3 },
      ];
      expect(rejectBuildContentCodes(items)).toEqual([
        { dm: '0101' },
        { dm: '0102' },
      ]);
    });
  });
});
