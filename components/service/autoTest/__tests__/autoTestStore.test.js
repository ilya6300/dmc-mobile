jest.mock('../../state/state_scan_code', () => ({
  __esModule: true,
  default: {
    scaningCode: jest.fn(raw => ({ dm: raw, tail: '' })),
  },
}));

import state_scan_code from '../../state/state_scan_code';
import autoTestStore, { createInitialAutoTestData } from '../store/autoTestStore';

describe('autoTestStore', () => {
  beforeEach(() => {
    autoTestStore.config = {
      taskid: '1001',
      scanIntervalMs: 100,
      scanCount: 3,
    };
    autoTestStore.reset();
    autoTestStore.unregisterScanHandler();
  });

  describe('createInitialAutoTestData', () => {
    it('должен создавать начальную структуру данных', () => {
      const data = createInitialAutoTestData(1001);
      expect(data.taskid).toBe(1001);
      expect(data.index_scan).toBe(0);
      expect(data.list_dm).toEqual([]);
      expect(data.counters.dm).toEqual({ verified: 0, printed: 0, defects: 0 });
    });
  });

  describe('setAutoTestData', () => {
    it('должен частично обновлять autoTestData', () => {
      autoTestStore.setAutoTestData({ index_scan: 5 });
      expect(autoTestStore.autoTestData.index_scan).toBe(5);
      expect(autoTestStore.autoTestData.taskid).toBe(1001);
    });
  });

  describe('incrementIndexScan', () => {
    it('должен увеличивать index_scan на 1', () => {
      autoTestStore.incrementIndexScan();
      expect(autoTestStore.autoTestData.index_scan).toBe(1);
      autoTestStore.incrementIndexScan();
      expect(autoTestStore.autoTestData.index_scan).toBe(2);
    });
  });

  describe('triggerScan', () => {
    it('должен отклонять промис если handler не зарегистрирован', async () => {
      await expect(autoTestStore.triggerScan('code')).rejects.toThrow(
        'Scan handler не зарегистрирован',
      );
    });

    it('должен вызывать handler и завершаться после setLastScanResult', async () => {
      const handler = jest.fn(dm_id => {
        autoTestStore.setLastScanResult({ ok: true, dm: dm_id.dm });
      });
      autoTestStore.registerScanHandler(handler);

      const result = await autoTestStore.triggerScan('RAW_CODE');

      expect(state_scan_code.scaningCode).toHaveBeenCalledWith('RAW_CODE');
      expect(handler).toHaveBeenCalled();
      expect(result).toBeUndefined();
      expect(autoTestStore.lastScanResult).toEqual({ ok: true, dm: 'RAW_CODE' });
    });

    it('должен отклонять промис при ошибке handler', async () => {
      autoTestStore.registerScanHandler(() => {
        throw new Error('handler error');
      });

      await expect(autoTestStore.triggerScan('code')).rejects.toThrow('handler error');
    });

    it('должен отклонять промис при неверном owner', async () => {
      autoTestStore.registerScanHandler(async () => {}, 'dm-info');

      await expect(
        autoTestStore.triggerScan('code', 'task-start'),
      ).rejects.toThrow('Неверный scan handler');
    });
  });

  describe('serialization waits', () => {
    it('должен сохранять patchDM если ответ пришёл до waitForPatchComplete', async () => {
      autoTestStore._pendingPatchResult = null;
      autoTestStore._pendingPatchError = null;
      autoTestStore.notifyPatchComplete({ success: true, status: 200, dm: '01046' });

      await expect(autoTestStore.waitForPatchComplete()).resolves.toEqual({
        success: true,
        status: 200,
        dm: '01046',
      });
    });

    it('должен сохранять ошибку patchDM если она пришла до waitForPatchComplete', async () => {
      autoTestStore._pendingPatchResult = null;
      autoTestStore._pendingPatchError = null;
      autoTestStore.notifyPatchError(new Error('patch failed'));

      await expect(autoTestStore.waitForPatchComplete()).rejects.toThrow(
        'patch failed',
      );
    });

    it('должен отдавать ранний patchDM после prepareSerializationWaits', async () => {
      autoTestStore.prepareSerializationWaits();
      autoTestStore.notifyPatchComplete({ success: true, status: 200 });

      await expect(autoTestStore.waitForPatchComplete()).resolves.toEqual({
        success: true,
        status: 200,
      });

      autoTestStore._clearSerializationWaiters();
    });

    it('должен ожидать nextAggregation', async () => {
      autoTestStore.prepareNextAggregationWait(1000);
      const waitPromise = autoTestStore.waitForNextAggregation();
      autoTestStore.notifyNextAggregationComplete({ level: 0, verified: 1 });

      await expect(waitPromise).resolves.toEqual({
        level: 0,
        verified: 1,
      });
    });
  });

  describe('enabled test cases', () => {
    it('должен возвращать только включённые тесты', () => {
      autoTestStore.setTestCaseEnabled('dm-info', false);
      autoTestStore.setTestCaseEnabled('serialization-db-no-agg', true);

      const ids = autoTestStore.getEnabledTestCaseIds();
      expect(ids).toContain('serialization-db-no-agg');
      expect(ids).not.toContain('dm-info');
    });
  });

  describe('reset', () => {
    it('должен сбрасывать runStatus и данные сканирования', () => {
      autoTestStore.setRunStatus('running');
      autoTestStore.setAutoTestData({ index_scan: 3 });
      autoTestStore.setLastScanResult({ data: 1 });
      autoTestStore.reset();

      expect(autoTestStore.runStatus).toBe('idle');
      expect(autoTestStore.autoTestData.index_scan).toBe(0);
      expect(autoTestStore.lastScanResult).toBeNull();
    });
  });
});
