jest.mock('../../state/state_scan_code', () => ({
  __esModule: true,
  default: {
    scaningCode: jest.fn(raw => ({ dm: String(raw).replace(/\x1D.*/, '') })),
  },
}));

import state_scan_code from '../../state/state_scan_code';
import {
  assertEqual,
  assertNotEmpty,
  assertRouteActive,
  assertDmInfoResult,
  formatDate,
  runAssertions,
  assertSerializationCounters,
  assertLevel0AggregationCounters,
} from '../engine/assertionEngine';

describe('assertionEngine', () => {
  describe('formatDate', () => {
    it('должен возвращать пустую строку для falsy значения', () => {
      expect(formatDate(null)).toBe('');
      expect(formatDate(undefined)).toBe('');
      expect(formatDate('')).toBe('');
    });

    it('должен форматировать дату через toLocaleDateString', () => {
      const value = '2024-06-15';
      expect(formatDate(value)).toBe(new Date(value).toLocaleDateString());
    });
  });

  describe('assertEqual', () => {
    it('должен возвращать pass при совпадении значений', () => {
      const result = assertEqual('a', 'a', 'label');
      expect(result.pass).toBe(true);
      expect(result.message).toBe('label: OK');
    });

    it('должен возвращать fail с сообщением при несовпадении', () => {
      const result = assertEqual('actual', 'expected', 'field');
      expect(result.pass).toBe(false);
      expect(result.message).toContain('field');
      expect(result.message).toContain('expected');
      expect(result.message).toContain('actual');
      expect(result.detail).toContain('assertEqual failed');
    });
  });

  describe('assertNotEmpty', () => {
    it('должен возвращать pass для непустого значения', () => {
      expect(assertNotEmpty('text', 'label').pass).toBe(true);
      expect(assertNotEmpty(42, 'label').pass).toBe(true);
    });

    it('должен возвращать fail для пустой строки, нуля и null', () => {
      expect(assertNotEmpty('', 'label').pass).toBe(false);
      expect(assertNotEmpty(0, 'label').pass).toBe(false);
      expect(assertNotEmpty(null, 'label').pass).toBe(false);
      expect(assertNotEmpty(undefined, 'label').pass).toBe(false);
    });
  });

  describe('assertRouteActive', () => {
    it('должен возвращать pass для активного маршрута', () => {
      const result = assertRouteActive(true, 'info');
      expect(result.pass).toBe(true);
      expect(result.message).toContain('info');
    });

    it('должен возвращать fail для неактивного маршрута', () => {
      const result = assertRouteActive(false, 'info');
      expect(result.pass).toBe(false);
      expect(result.message).toContain('не активен');
    });
  });

  describe('assertDmInfoResult', () => {
    const task = {
      taskid: 1001,
      mandate: '2024-01-15',
      taskdate: '2024-02-20',
      product: { gtin: '04600000001234', name: 'Тестовый продукт' },
    };
    const listDmItem = { code: '010460000000123421ABC123', status: 10 };

  it('должен возвращать pass при валидном result', () => {
      const normalizedCode = state_scan_code.scaningCode(listDmItem.code).dm;
      const result = assertDmInfoResult(
        {
          code: normalizedCode,
          gtin: task.product.gtin,
          production: task.product.name,
          status: 'Проверен',
          dateProduction: formatDate(task.mandate),
          task: task.taskid,
          date_task: formatDate(task.taskdate),
          status_task: 'В работе',
          aggregate: 'Не в агрегате',
          dateSer: '',
          emission_date: '',
        },
        task,
        listDmItem,
      );
      expect(result.pass).toBe(true);
      expect(result.message).toContain('все поля валидны');
    });

    it('должен проверять dateSer и emission_date из listDmItem', () => {
      const normalizedCode = state_scan_code.scaningCode(listDmItem.code).dm;
      const itemWithDates = {
        ...listDmItem,
        scandate: '2024-03-10',
        emission_date: '2024-04-01',
      };
      const result = assertDmInfoResult(
        {
          code: normalizedCode,
          gtin: task.product.gtin,
          production: task.product.name,
          status: 'Проверен',
          dateProduction: formatDate(task.mandate),
          task: task.taskid,
          date_task: formatDate(task.taskdate),
          status_task: 'В работе',
          aggregate: 'Не в агрегате',
          dateSer: formatDate('2024-03-10'),
          emission_date: formatDate('2024-04-01'),
        },
        task,
        itemWithDates,
      );
      expect(result.pass).toBe(true);
    });

    it('должен возвращать fail при неверном gtin', () => {
      const normalizedCode = state_scan_code.scaningCode(listDmItem.code).dm;
      const result = assertDmInfoResult(
        {
          code: normalizedCode,
          gtin: 'wrong',
          production: task.product.name,
          status: 'Проверен',
          dateProduction: formatDate(task.mandate),
          task: task.taskid,
          date_task: formatDate(task.taskdate),
          status_task: 'В работе',
          aggregate: 'Не в агрегате',
          dateSer: '',
          emission_date: '',
        },
        task,
        listDmItem,
      );
      expect(result.pass).toBe(false);
      expect(result.message).toContain('gtin');
    });
  });

  describe('assertSerializationCounters', () => {
    it('должен проверять count_verification и checkCountDM', () => {
      const result = assertSerializationCounters(6, 6, { verified: 6 });
      expect(result.pass).toBe(true);
    });

    it('должен возвращать fail при расхождении счётчиков', () => {
      const result = assertSerializationCounters(5, 6, { verified: 6 });
      expect(result.pass).toBe(false);
    });
  });

  describe('assertLevel0AggregationCounters', () => {
    it('должен проверять structure_list_aggregation и checkCountAggr', () => {
      const result = assertLevel0AggregationCounters(2, 2, { verified: 2 });
      expect(result.pass).toBe(true);
    });

    it('должен возвращать fail при расхождении счётчиков level_0', () => {
      const result = assertLevel0AggregationCounters(1, 2, { verified: 2 });
      expect(result.pass).toBe(false);
    });
  });

  describe('runAssertions', () => {
    it('должен возвращать pass если все проверки успешны', () => {
      const result = runAssertions([
        { pass: true, message: 'a' },
        { pass: true, message: 'b' },
      ]);
      expect(result.pass).toBe(true);
    });

    it('должен возвращать первую неуспешную проверку', () => {
      const failed = { pass: false, message: 'error' };
      const result = runAssertions([
        { pass: true, message: 'a' },
        failed,
        { pass: false, message: 'other' },
      ]);
      expect(result).toBe(failed);
    });
  });
});
