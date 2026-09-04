import {
  buildDefectsVUpdate,
  createWithDefectCountLock,
} from './defectCountLock';

describe('defectCountLock', () => {
  describe('createWithDefectCountLock', () => {
    it('должен сериализовать параллельные инкременты для одного taskid', async () => {
      const queues = new Map();
      const withDefectCountLock = createWithDefectCountLock(queues);
      let currentDefects = 0;

      const increment = async () => {
        const base = currentDefects;
        await new Promise(resolve => setTimeout(resolve, 20));
        currentDefects = base + 1;
      };

      await Promise.all([
        withDefectCountLock(14455, increment),
        withDefectCountLock(14455, increment),
        withDefectCountLock(14455, increment),
      ]);

      expect(currentDefects).toBe(3);
    });
  });

  describe('buildDefectsVUpdate', () => {
    it('не должен уводить verified ниже 0', () => {
      expect(buildDefectsVUpdate({ defects: 3, verified: 0 })).toEqual({
        defects: 4,
      });
    });

    it('должен уменьшать verified если он больше 0', () => {
      expect(buildDefectsVUpdate({ defects: 2, verified: 5 })).toEqual({
        defects: 3,
        verified: 4,
      });
    });
  });
});
