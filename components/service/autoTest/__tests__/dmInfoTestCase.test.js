jest.mock('../../state/state', () => ({
  __esModule: true,
  default: { server_status: 200 },
}));

jest.mock('../../state/state_scan_code', () => ({
  __esModule: true,
  default: {
    scaningCode: jest.fn(raw => ({ dm: String(raw), tail: '' })),
  },
}));

import dmInfoTestCase from '../cases/dmInfoTestCase';
import { formatDate } from '../engine/assertionEngine';
import { ROUTE_DM_INFO } from '../utils/constants';

const createTask = () => ({
  taskid: 1001,
  mandate: '2024-01-15',
  taskdate: '2024-02-20',
  product: { gtin: '04600000001234', name: 'Тестовый продукт' },
});

const createListItem = () => ({
  code: '010460000000123421ABC',
  status: 10,
  aggregate: false,
});

const createMockReport = () => {
  const steps = [];
  let stepId = 0;

  return {
    steps,
    startStep: jest.fn((stepName, testCaseId = 'dm-info') => {
      const id = ++stepId;
      steps.push({ id, stepName, testCaseId, status: 'pending', message: '' });
      return id;
    }),
    passStep: jest.fn((id, message) => {
      const step = steps.find(s => s.id === id);
      if (step) {
        step.status = 'pass';
        step.message = message;
      }
    }),
    failStep: jest.fn((id, message, detail) => {
      const step = steps.find(s => s.id === id);
      if (step) {
        step.status = 'fail';
        step.message = message;
        step.errorDetail = detail;
      }
    }),
  };
};

describe('dmInfoTestCase', () => {
  it('должен иметь id и name', () => {
    expect(dmInfoTestCase.id).toBe('dm-info');
    expect(dmInfoTestCase.name).toBe('Информация по коду');
  });

  describe('preconditions', () => {
    it('должен выбрасывать ошибку при пустом list_dm', async () => {
      const store = { autoTestData: { list_dm: [] } };
      await expect(dmInfoTestCase.preconditions({ store })).rejects.toThrow(
        'list_dm пуст',
      );
    });

    it('должен возвращать true если list_dm не пуст и сервер доступен', async () => {
      const store = { autoTestData: { list_dm: [createListItem()] } };
      await expect(dmInfoTestCase.preconditions({ store })).resolves.toBe(true);
    });

    it('должен выбрасывать ошибку при server_status !== 200', async () => {
      const state = require('../../state/state').default;
      state.server_status = 500;
      const store = { autoTestData: { list_dm: [createListItem()] } };
      await expect(dmInfoTestCase.preconditions({ store })).rejects.toThrow(
        'server_status',
      );
      state.server_status = 200;
    });
  });

  describe('run', () => {
    const task = createTask();
    const listItem = createListItem();

    const buildContext = (overrides = {}) => {
      const report = createMockReport();
      const store = {
        autoTestData: {
          task,
          list_dm: [listItem],
          index_scan: 0,
        },
        config: { scanCount: 1, scanIntervalMs: 0 },
        lastScanResult: null,
        _scanHandler: null,
        _scanHandlerOwner: null,
        registerScanHandler: jest.fn((handler, owner) => {
          store._scanHandler = handler;
          store._scanHandlerOwner = owner;
        }),
        hasScanHandler: jest.fn(owner => {
          if (!store._scanHandler) {
            return false;
          }
          if (!owner) {
            return true;
          }
          return store._scanHandlerOwner === owner;
        }),
        closeDmInfoResult: jest.fn(),
        incrementIndexScan: jest.fn(() => {
          store.autoTestData.index_scan += 1;
        }),
        resetIndexScan: jest.fn(() => {
          store.autoTestData.index_scan = 0;
        }),
        setLastScanResult: jest.fn(result => {
          store.lastScanResult = result;
        }),
      };

      const navigation = {
        navigateTo: jest.fn(),
        waitForRoute: jest.fn().mockResolvedValue(true),
        waitForScanHandler: jest.fn().mockResolvedValue(true),
      };

      const scanner = {
        scan: jest.fn(async code => {
          const dm_id = { dm: code, tail: '' };
          store._scanHandler?.(dm_id);
          store.setLastScanResult({
            code: dm_id.dm,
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
        });
        }),
      };

      const delay = jest.fn().mockResolvedValue(undefined);

      return {
        store,
        navigation,
        scanner,
        report,
        delay,
        ...overrides,
      };
    };

    it('должен успешно выполнить сценарий сканирования', async () => {
      const ctx = buildContext();
      ctx.store.registerScanHandler(dm_id => dm_id, 'dm-info');

      await dmInfoTestCase.run(ctx);

      expect(ctx.navigation.navigateTo).toHaveBeenCalledWith(ROUTE_DM_INFO);
      expect(ctx.scanner.scan).toHaveBeenCalledWith(listItem.code);
      expect(ctx.store.incrementIndexScan).toHaveBeenCalled();
      expect(ctx.store.resetIndexScan).toHaveBeenCalled();
      expect(ctx.report.passStep).toHaveBeenCalled();
      expect(ctx.report.steps.every(s => s.status !== 'pending')).toBe(true);
    });

    it('должен завершать шаг с ошибкой если маршрут не активен', async () => {
      const ctx = buildContext();
      ctx.navigation.waitForRoute = jest.fn().mockResolvedValue(false);

      await expect(dmInfoTestCase.run(ctx)).rejects.toThrow('не активен');
      expect(ctx.report.failStep).toHaveBeenCalled();
    });

    it('должен завершать шаг с ошибкой если scan handler не зарегистрирован', async () => {
      const ctx = buildContext();
      ctx.navigation.waitForScanHandler = jest.fn().mockResolvedValue(false);

      await expect(dmInfoTestCase.run(ctx)).rejects.toThrow(
        'DMInfo не зарегистрировал scan handler',
      );
      expect(ctx.report.failStep).toHaveBeenCalled();
    });

    it('должен завершать шаг с ошибкой при невалидном result', async () => {
      const ctx = buildContext();
      ctx.store.registerScanHandler(dm_id => dm_id, 'dm-info');
      ctx.scanner.scan = jest.fn(async () => {
        ctx.store.setLastScanResult(null);
      });

      await expect(dmInfoTestCase.run(ctx)).rejects.toThrow(
        'ResultComponent не вернул result',
      );
      expect(ctx.report.failStep).toHaveBeenCalled();
    });
  });
});
