import autoTestStore from '../store/autoTestStore';
import reportManager from '../engine/reportManager';
import navigationDriver from '../drivers/navigationDriver';
import scannerDriver from '../drivers/scannerDriver';
import { loadAutoTestData } from '../data/dataLoader';
import { getTestCases } from '../cases/testCaseRegistry';
import dmInfoTestCase from '../cases/dmInfoTestCase';
import { registerTestCase } from '../cases/testCaseRegistry';

registerTestCase(dmInfoTestCase);

const delay = ms => new Promise(resolve => setTimeout(resolve, ms));

class AutoTestRunner {
  _running = false;

  async run(testCaseIds) {
    if (this._running) {
      return;
    }

    this._running = true;
    reportManager.reset();
    autoTestStore.setRunStatus('loading');

    const taskid = Number(autoTestStore.config.taskid);
    if (!taskid) {
      autoTestStore.setRunStatus('failed');
      this._running = false;
      throw new Error('Укажите taskid перед запуском');
    }

    try {
      const loadStepId = reportManager.startStep('Загрузка данных задания');
      const autoTestData = await loadAutoTestData(taskid);
      autoTestStore.setAutoTestData(autoTestData);
      reportManager.passStep(
        loadStepId,
        `OK (кодов: ${autoTestData.list_dm.length})`,
      );

      autoTestStore.setRunStatus('running');
      const cases = getTestCases(testCaseIds || ['dm-info']);
      const context = {
        store: autoTestStore,
        navigation: navigationDriver,
        scanner: scannerDriver,
        report: reportManager,
        delay,
      };

      for (const testCase of cases) {
        await testCase.preconditions(context);
        await testCase.run(context);
      }

      autoTestStore.setRunStatus('completed');
    } catch (error) {
      console.error('AutoTestRunner', error);
      autoTestStore.setRunStatus('failed');
      throw error;
    } finally {
      this._running = false;
    }
  }

  stop() {
    this._running = false;
    autoTestStore.setRunStatus('stopped');
  }
}

export default new AutoTestRunner();
