import { GS1_SEPARATOR } from '../utils/constants';
import {
  buildDmTail,
  buildDmCode,
  mapDmListItem,
} from '../utils/gs1CodeBuilder';

describe('gs1CodeBuilder', () => {
  describe('buildDmTail', () => {
    it('должен возвращать dm_tail если он задан', () => {
      expect(buildDmTail({ dm_tail: 'TAIL' })).toBe('TAIL');
    });

    it('должен возвращать dm_93 если dm_tail отсутствует', () => {
      expect(buildDmTail({ dm_93: '93VAL' })).toBe('93VAL');
    });

    it('должен склеивать dm_91 и dm_92 через GS1_SEPARATOR', () => {
      const tail = buildDmTail({ dm_91: '91', dm_92: '92' });
      expect(tail).toBe(`91${GS1_SEPARATOR}92`);
    });

    it('должен возвращать пустую строку если tail-поля отсутствуют', () => {
      expect(buildDmTail({ dm: '01046' })).toBe('');
    });
  });

  describe('buildDmCode', () => {
    it('должен возвращать dm без separator если tail пустой', () => {
      expect(buildDmCode({ dm: '0104600000001234' })).toBe('0104600000001234');
    });

    it('должен склеивать dm и tail через GS1_SEPARATOR', () => {
      const item = { dm: '01046', dm_tail: 'ABC' };
      expect(buildDmCode(item)).toBe(`01046${GS1_SEPARATOR}ABC`);
    });
  });

  describe('mapDmListItem', () => {
    it('должен маппить элемент списка DM в формат autoTest', () => {
      const item = { dm: '01046', dm_tail: 'TAIL', status: 10 };
      const mapped = mapDmListItem(item);

      expect(mapped).toEqual({
        code: `01046${GS1_SEPARATOR}TAIL`,
        status: 10,
        aggregate: false,
        scandate: null,
        emission_date: null,
      });
    });
  });
});
