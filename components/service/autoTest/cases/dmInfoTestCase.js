import { ROUTE_DM_INFO, SCAN_HANDLER_DM_INFO } from '../utils/constants';
import {
  assertDmInfoResult,
  assertRouteActive,
} from '../engine/assertionEngine';
import state from '../../state/state';

const dmInfoTestCase = {
  id: 'dm-info',
  name: 'Информация по коду',

  preconditions: async ctx => {
    if (state.server_status !== 200) {
      throw new Error(
        `Сервер недоступен: server_status = ${state.server_status}`,
      );
    }
    if (!ctx.store.autoTestData.list_dm.length) {
      throw new Error('list_dm пуст — загрузите данные задания');
    }
    return true;
  },

  run: async ctx => {
    const { store, navigation, scanner, report, delay, shouldStop } = ctx;
    const { autoTestData, config } = store;

    const routeStepId = report.startStep('Переход на «Информация по коду»');
    navigation.navigateTo(ROUTE_DM_INFO);
    const routeReady = await navigation.waitForRoute(ROUTE_DM_INFO);
    const routeAssert = assertRouteActive(routeReady, ROUTE_DM_INFO);
    if (!routeAssert.pass) {
      report.failStep(routeStepId, routeAssert.message, routeAssert.detail);
      throw new Error(routeAssert.message);
    }
    report.passStep(routeStepId, routeAssert.message);

    const renderStepId = report.startStep('Рендер DMInfo');
    const handlerReady = await navigation.waitForScanHandler(
      SCAN_HANDLER_DM_INFO,
      15000,
    );
    if (!handlerReady) {
      const message = 'DMInfo не зарегистрировал scan handler';
      report.failStep(renderStepId, message, message);
      throw new Error(message);
    }
    report.passStep(renderStepId, 'DMInfo готов к сканированию');

    for (let i = 0; i < config.scanCount; i++) {
      if (shouldStop?.()) {
        throw new Error('Прогон остановлен пользователем');
      }

      const scanIndex = store.autoTestData.index_scan;
      const listItem = autoTestData.list_dm[scanIndex];
      if (!listItem) {
        throw new Error(`Нет кода в list_dm по индексу ${scanIndex}`);
      }

      const scanStepId = report.startStep(
        `Сканирование кода [${i + 1}/${config.scanCount}]`,
      );

      try {
        await scanner.scan(listItem.code);
        await delay(300);

        const result = store.lastScanResult;
        if (!result) {
          report.failStep(
            scanStepId,
            'ResultComponent не вернул result',
            'lastScanResult is null',
          );
          throw new Error('ResultComponent не вернул result');
        }

        const resultAssert = assertDmInfoResult(
          result,
          autoTestData.task,
          listItem,
        );
        if (!resultAssert.pass) {
          report.failStep(
            scanStepId,
            resultAssert.message,
            resultAssert.detail,
          );
          throw new Error(resultAssert.message);
        }

        report.passStep(scanStepId, resultAssert.message);
        store.incrementIndexScan();

        if (i < config.scanCount - 1) {
          await delay(config.scanIntervalMs);
          store.closeDmInfoResult();
          await delay(300);
        }
      } catch (error) {
        if (report.steps.find(step => step.id === scanStepId)?.status === 'pending') {
          report.failStep(scanStepId, error.message, String(error.stack || error));
        }
        throw error;
      }
    }

    store.closeDmInfoResult?.();
    await delay(300);
    store.resetIndexScan();
  },
};

export default dmInfoTestCase;
