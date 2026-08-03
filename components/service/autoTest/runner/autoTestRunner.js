import autoTestStore from '../store/autoTestStore';
import reportManager from '../engine/reportManager';
import navigationDriver from '../drivers/navigationDriver';
import scannerDriver from '../drivers/scannerDriver';
import { loadAutoTestData } from '../data/dataLoader';
import { getTestCases } from '../cases/testCaseRegistry';
import dmInfoTestCase from '../cases/dmInfoTestCase';
import serializationDbNoAggTestCase from '../cases/serializationDbNoAggTestCase';
import serializationDbLvl0AggTestCase from '../cases/serializationDbLvl0AggTestCase';
import { registerTestCase } from '../cases/testCaseRegistry';
import { ROUTE_TASKS } from '../utils/constants';

registerTestCase(dmInfoTestCase);
registerTestCase(serializationDbNoAggTestCase);
registerTestCase(serializationDbLvl0AggTestCase);

const delay = ms => new Promise(resolve => setTimeout(resolve, ms));

class AutoTestRunner {
  _running = false;

  shouldStop() {
    return !this._running || autoTestStore.runStatus === 'stopped';
  }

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

    const enabledIds = testCaseIds || autoTestStore.getEnabledTestCaseIds();
    const cases = getTestCases(enabledIds);
    if (!cases.length) {
      autoTestStore.setRunStatus('failed');
      this._running = false;
      throw new Error('Включите хотя бы один тест в настройках автотеста');
    }

    let loadStepId = null;

    try {
      loadStepId = reportManager.startStep('Загрузка данных задания');
      const autoTestData = await loadAutoTestData(taskid);
      autoTestStore.setAutoTestData(autoTestData);
      reportManager.passStep(
        loadStepId,
        `OK (кодов: ${autoTestData.list_dm.length})`,
      );

      autoTestStore.setRunStatus('running');

      const runsDmInfo = cases.some(testCase => testCase.id === 'dm-info');
      if (!runsDmInfo) {
        autoTestStore.closeDmInfoResult?.();
        autoTestStore.resetIndexScan();
        navigationDriver.navigateTo(ROUTE_TASKS);
        await navigationDriver.waitForRoute(ROUTE_TASKS, 10000);
      }

      const context = {
        store: autoTestStore,
        navigation: navigationDriver,
        scanner: scannerDriver,
        report: reportManager,
        delay,
        shouldStop: () => this.shouldStop(),
      };

      for (const testCase of cases) {
        if (this.shouldStop()) {
          break;
        }
        await testCase.preconditions(context);
        await testCase.run(context);
      }

      if (this.shouldStop()) {
        autoTestStore.setRunStatus('stopped');
      } else {
        autoTestStore.setRunStatus('completed');
      }
    } catch (error) {
      console.error('AutoTestRunner', error);
      if (loadStepId) {
        const loadStep = reportManager.steps.find(step => step.id === loadStepId);
        if (loadStep?.status === 'pending') {
          reportManager.failStep(
            loadStepId,
            error.message,
            String(error.stack || error),
          );
        }
      }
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
