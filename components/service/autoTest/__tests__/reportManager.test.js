import reportManager from '../engine/reportManager';

describe('reportManager', () => {
  beforeEach(() => {
    reportManager.reset();
  });

  describe('startStep', () => {
    it('должен добавлять шаг со статусом pending', () => {
      const stepId = reportManager.startStep('Тестовый шаг', 'dm-info');
      const step = reportManager.steps.find(s => s.id === stepId);

      expect(step).toBeDefined();
      expect(step.stepName).toBe('Тестовый шаг');
      expect(step.testCaseId).toBe('dm-info');
      expect(step.status).toBe('pending');
      expect(step.message).toBe('');
    });

    it('должен увеличивать id шагов', () => {
      const firstId = reportManager.startStep('Шаг 1');
      const secondId = reportManager.startStep('Шаг 2');
      expect(secondId).toBe(firstId + 1);
    });
  });

  describe('passStep', () => {
    it('должен обновлять статус шага на pass', () => {
      const stepId = reportManager.startStep('Шаг');
      reportManager.passStep(stepId, 'Успех');
      const step = reportManager.steps.find(s => s.id === stepId);

      expect(step.status).toBe('pass');
      expect(step.message).toBe('Успех');
      expect(step.durationMs).toBeGreaterThanOrEqual(0);
    });
  });

  describe('skipStep', () => {
    it('должен обновлять статус шага на skip', () => {
      const stepId = reportManager.startStep('Шаг');
      reportManager.skipStep(stepId, 'Пропуск', 'Код: 123');
      const step = reportManager.steps.find(s => s.id === stepId);

      expect(step.status).toBe('skip');
      expect(step.message).toBe('Пропуск');
      expect(step.errorDetail).toBe('Код: 123');
    });
  });

  describe('failStep', () => {
    it('должен обновлять статус шага на fail с деталями ошибки', () => {
      const stepId = reportManager.startStep('Шаг');
      reportManager.failStep(stepId, 'Ошибка', 'stack trace');
      const step = reportManager.steps.find(s => s.id === stepId);

      expect(step.status).toBe('fail');
      expect(step.message).toBe('Ошибка');
      expect(step.errorDetail).toBe('stack trace');
    });
  });

  describe('toggleErrorDetail', () => {
    it('должен открывать детали ошибки для шага', () => {
      const stepId = reportManager.startStep('Шаг');
      reportManager.toggleErrorDetail(stepId);

      expect(reportManager.showErrorDetail).toBe(true);
      expect(reportManager.selectedErrorStepId).toBe(stepId);
      expect(reportManager.selectedErrorStep.id).toBe(stepId);
    });
  });

  describe('backToSummary', () => {
    it('должен скрывать детали ошибки и сбрасывать выбранный шаг', () => {
      const stepId = reportManager.startStep('Шаг');
      reportManager.toggleErrorDetail(stepId);
      reportManager.backToSummary();

      expect(reportManager.showErrorDetail).toBe(false);
      expect(reportManager.selectedErrorStepId).toBeNull();
    });
  });

  describe('reset', () => {
    it('должен очищать все шаги и состояние UI', () => {
      const stepId = reportManager.startStep('Шаг');
      reportManager.failStep(stepId, 'fail');
      reportManager.toggleErrorDetail(stepId);
      reportManager.reset();

      expect(reportManager.steps).toEqual([]);
      expect(reportManager.showErrorDetail).toBe(false);
      expect(reportManager.selectedErrorStepId).toBeNull();
    });
  });
});
