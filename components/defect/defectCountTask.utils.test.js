import {
  isValidDefectCountTaskId,
  resolveDefectCountTaskId,
} from './defectCountTask.utils';

describe('defectCountTask.utils', () => {
  describe('isValidDefectCountTaskId', () => {
    it('отклоняет пустой, нулевой и отрицательный taskid', () => {
      expect(isValidDefectCountTaskId(null)).toBe(false);
      expect(isValidDefectCountTaskId(undefined)).toBe(false);
      expect(isValidDefectCountTaskId('')).toBe(false);
      expect(isValidDefectCountTaskId(0)).toBe(false);
      expect(isValidDefectCountTaskId(-1)).toBe(false);
    });

    it('принимает положительный числовой и строковый taskid', () => {
      expect(isValidDefectCountTaskId(1362303)).toBe(true);
      expect(isValidDefectCountTaskId('1362303')).toBe(true);
    });
  });

  describe('resolveDefectCountTaskId', () => {
    const setTaskId = 1362303;

    it('при отбраковке через «Его агрегат» берёт taskid набора из aggregate', () => {
      const parentAggregate = { unit_id: 'SET_CODE', taskid: setTaskId, level: 0 };
      expect(resolveDefectCountTaskId(parentAggregate, 0)).toBe(setTaskId);
    });

    it('предпочитает taskid aggregate, если в сторе другой задание', () => {
      const parentAggregate = { taskid: setTaskId };
      expect(resolveDefectCountTaskId(parentAggregate, 999999)).toBe(setTaskId);
    });

    it('если aggregate без taskid, использует aggregationCollection.task', () => {
      expect(resolveDefectCountTaskId(null, setTaskId)).toBe(setTaskId);
      expect(resolveDefectCountTaskId({}, setTaskId)).toBe(setTaskId);
    });
  });

  describe('сценарий набора через КМ вложения', () => {
    it('после выбора родительского агрегата taskid валиден для RenderCount', () => {
      const parentAfterHisAggregate = { taskid: 1362303, level: 0 };
      const storeTaskBeforeFix = 0;

      const countTaskId = resolveDefectCountTaskId(
        parentAfterHisAggregate,
        storeTaskBeforeFix,
      );
      expect(isValidDefectCountTaskId(countTaskId)).toBe(true);
      expect(countTaskId).toBe(parentAfterHisAggregate.taskid);
    });

    it('без parent taskid и с нулём в сторе счётчики не должны опрашиваться', () => {
      const countTaskId = resolveDefectCountTaskId(null, 0);
      expect(isValidDefectCountTaskId(countTaskId)).toBe(false);
    });
  });
});