import {
  codeMatchesRow,
  findRowIndexByScan,
  isDmInfoHit,
  resolveChainStartIdFromAggregate,
  resolveChainStartIdFromUnit,
} from './aggregationSearch.utils';

describe('aggregationSearch.utils', () => {
  describe('isDmInfoHit', () => {
    it('возвращает false для пустого ответа', () => {
      expect(isDmInfoHit(undefined)).toBe(false);
      expect(isDmInfoHit({})).toBe(false);
    });

    it('возвращает true для объекта с данными', () => {
      expect(isDmInfoHit({ dm: 'x' })).toBe(true);
    });
  });

  describe('resolveChainStartIdFromUnit', () => {
    it('not_in_aggregate без aggregate', () => {
      expect(resolveChainStartIdFromUnit({ aggregate: null }).kind).toBe(
        'not_in_aggregate',
      );
      expect(resolveChainStartIdFromUnit({ aggregate: '' }).kind).toBe(
        'not_in_aggregate',
      );
    });

    it('chain с aggregate', () => {
      const r = resolveChainStartIdFromUnit({ aggregate: 'AGR-1' });
      expect(r).toEqual({ kind: 'chain', startId: 'AGR-1' });
    });
  });

  describe('resolveChainStartIdFromAggregate', () => {
    it('missing без unit_id', () => {
      expect(resolveChainStartIdFromAggregate({}).kind).toBe('missing');
    });

    it('chain с unit_id', () => {
      expect(resolveChainStartIdFromAggregate({ unit_id: 'U1' })).toEqual({
        kind: 'chain',
        startId: 'U1',
      });
    });
  });

  describe('codeMatchesRow', () => {
    it('совпадение строк', () => {
      expect(codeMatchesRow('ABC', 'ABC')).toBe(true);
    });

    it('совпадение с префиксом 00', () => {
      expect(codeMatchesRow('123', '00123')).toBe(true);
    });
  });

  describe('findRowIndexByScan', () => {
    const rows = [{ code: 'ROW-1' }, { code: '00SSCC18' }];

    it('находит по dm', () => {
      expect(findRowIndexByScan(rows, 'ROW-1', null)).toBe(0);
    });

    it('возвращает -1 если нет в списке', () => {
      expect(findRowIndexByScan(rows, 'OTHER', null)).toBe(-1);
    });
  });
});
