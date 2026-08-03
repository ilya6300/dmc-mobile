import {
  ROUTE_TASKS,
  SCAN_HANDLER_SERIALIZATION,
  SCAN_HANDLER_TASK_START,
  SERIALIZATION_LVL0_AGG_TARGET,
  SERIALIZATION_SCAN_INTERVAL_MS,
} from '../utils/constants';
import {
  assertLevel0AggregationCounters,
  assertRouteActive,
} from '../engine/assertionEngine';
import { isAlreadySerializedError } from '../utils/serializationErrors';
import {
  syncStoreDmVerifiedFromState,
  verifySerializationCountersAfterPatch,
} from '../utils/serializationCounters';
import settingsDriver from '../drivers/settingsDriver';
import {
  answerQueryLevel0Aggregation,
  confirmNoCompectCheck,
  confirmSerializationInterrupt,
} from '../drivers/uiDriver';
import { waitForAggregationComplete } from '../drivers/aggregationWaitDriver';
import apiRequest from '../../api/api.request';
import state from '../../state/state';
import state_aggregation from '../../state/state_aggregation';

const TEST_CASE_ID = 'serialization-db-lvl0-agg';

const markAlreadySerializedSkip = (report, stepId, code) => {
  report.skipStep(
    stepId,
    'Код уже верифицирован — пропуск',
    `Код: ${code}`,
  );
};

const pauseAfterSerializationScan = delay =>
  delay(SERIALIZATION_SCAN_INTERVAL_MS);

const getLevel0AggregationSize = task => {
  const dimension = task.dimensions?.['0'] ?? task.dimensions?.[0];
  if (!dimension?.size) {
    throw new Error('Задание не содержит агрегацию 0 уровня');
  }
  return dimension.size;
};

const formatScanStepMessage = ({
  listItem,
  codesInAggregate,
  aggSize,
  aggregateNumber,
  verifiedCounter,
  patchResult,
}) => {
  const parts = [
    `Агрегат ${aggregateNumber}/${SERIALIZATION_LVL0_AGG_TARGET}`,
    `Код: ${listItem.code}`,
    `в агрегате ${codesInAggregate}/${aggSize}`,
    `counters.dm.verified=${verifiedCounter}`,
    `state.count_verification=${state.count_verification}`,
  ];
  if (patchResult?.dm) {
    parts.push(`patchDM: ${patchResult.dm}`);
  }
  return parts.join(' | ');
};

const scanAndVerifyCode = async ({
  ctx,
  store,
  task,
  listItem,
  scanStepId,
  enteredSerialization,
  verifiedCounter,
  codesInAggregate,
  aggSize,
  aggregateNumber,
}) => {
  const { navigation, scanner, report, delay } = ctx;

  store.prepareSerializationWaits();
  let baselineVerified;

  if (!enteredSerialization) {
    store.setAutoAnswerLevel0Aggregation(true);
    const enterPromise = store.waitForEnterSerialization();
    try {
      await scanner.scan(listItem.code, SCAN_HANDLER_TASK_START);
      await enterPromise;
    } catch (error) {
      if (isAlreadySerializedError(error)) {
        markAlreadySerializedSkip(report, scanStepId, listItem.code);
        store.incrementIndexScan();
        await pauseAfterSerializationScan(delay);
        return { skipped: true, enteredSerialization: false };
      }
      throw error;
    }

    const queryShown = await answerQueryLevel0Aggregation(store, delay);
    store.setAutoAnswerLevel0Aggregation(false);
    if (queryShown) {
      await delay(500);
    } else if (store.serializationPhase !== 'serializing') {
      throw new Error(
        'Не выбран режим сериализации с агрегацией 0 уровня (QueryTaskAgregation)',
      );
    }

    enteredSerialization = true;
    baselineVerified = state.count_verification;
  } else {
    baselineVerified = state.count_verification;
    const serializationHandlerReady = await navigation.waitForScanHandler(
      SCAN_HANDLER_SERIALIZATION,
      15000,
    );
    if (!serializationHandlerReady) {
      throw new Error('Serialization не зарегистрировал scan handler');
    }
    try {
      await scanner.scan(listItem.code, SCAN_HANDLER_SERIALIZATION);
    } catch (error) {
      if (isAlreadySerializedError(error)) {
        markAlreadySerializedSkip(report, scanStepId, listItem.code);
        store.incrementIndexScan();
        await pauseAfterSerializationScan(delay);
        return { skipped: true, enteredSerialization };
      }
      throw error;
    }
  }

  let patchResult;
  try {
    patchResult = await store.waitForPatchComplete();
  } catch (error) {
    if (isAlreadySerializedError(error)) {
      markAlreadySerializedSkip(report, scanStepId, listItem.code);
      store.incrementIndexScan();
      await pauseAfterSerializationScan(delay);
      return { skipped: true, enteredSerialization };
    }
    throw error;
  }

  await pauseAfterSerializationScan(delay);

  if (!patchResult?.success) {
    const patchError = new Error(
      patchResult?.error ||
        `patchDM завершился с ошибкой (status: ${patchResult?.status})`,
    );
    if (isAlreadySerializedError(patchError)) {
      markAlreadySerializedSkip(report, scanStepId, listItem.code);
      store.incrementIndexScan();
      await pauseAfterSerializationScan(delay);
      return { skipped: true, enteredSerialization };
    }
    report.failStep(scanStepId, patchError.message, patchError.message);
    throw patchError;
  }

  const counterAssert = await verifySerializationCountersAfterPatch(
    task,
    baselineVerified,
  );
  if (!counterAssert.pass) {
    report.failStep(
      scanStepId,
      counterAssert.message,
      `Код: ${listItem.code}\n${counterAssert.detail}`,
    );
    throw new Error(counterAssert.message);
  }

  const newVerifiedCounter = syncStoreDmVerifiedFromState(store);
  store.incrementIndexScan();
  codesInAggregate += 1;

  report.passStep(
    scanStepId,
    formatScanStepMessage({
      listItem,
      codesInAggregate,
      aggSize,
      aggregateNumber,
      verifiedCounter: newVerifiedCounter,
      patchResult,
    }),
  );

  return {
    skipped: false,
    enteredSerialization,
    verifiedCounter: newVerifiedCounter,
    codesInAggregate,
  };
};

const serializationDbLvl0AggTestCase = {
  id: TEST_CASE_ID,
  name: 'Сериализация: коды в БД, агрегация 0 уровня',

  preconditions: async ctx => {
    if (state.server_status !== 200) {
      throw new Error(
        `Сервер недоступен: server_status = ${state.server_status}`,
      );
    }
    if (!ctx.store.autoTestData.list_dm.length) {
      throw new Error('list_dm пуст — загрузите данные задания');
    }
    if (!ctx.store.autoTestData.task) {
      throw new Error('task не загружен в autoTestData');
    }
    const task = ctx.store.autoTestData.task;
    if (!task.dimensions || JSON.stringify(task.dimensions) === '{}') {
      throw new Error('Задание не содержит агрегацию');
    }
    getLevel0AggregationSize(task);
    return true;
  },

  run: async ctx => {
    const { store, navigation, report, delay, shouldStop } = ctx;
    const { autoTestData } = store;
    const task = autoTestData.task;
    const aggSize = getLevel0AggregationSize(task);

    const prepStepId = report.startStep('Подготовка сериализации', TEST_CASE_ID);
    store.closeDmInfoResult?.();
    await settingsDriver.ensureModeScanToPrintStatus();
    await settingsDriver.ensureControlPrintAggregationDisabled();
    report.passStep(
      prepStepId,
      'mode_scan_to_print_status=true, control_print_aggregation=false',
    );

    const routeStepId = report.startStep(
      'Переход на «Сериализация»',
      TEST_CASE_ID,
    );
    navigation.navigateTo(ROUTE_TASKS);
    const routeReady = await navigation.waitForRoute(ROUTE_TASKS);
    const routeAssert = assertRouteActive(routeReady, ROUTE_TASKS);
    if (!routeAssert.pass) {
      report.failStep(routeStepId, routeAssert.message, routeAssert.detail);
      throw new Error(routeAssert.message);
    }
    report.passStep(routeStepId, routeAssert.message);

    const renderStepId = report.startStep('Ожидание TaskStart', TEST_CASE_ID);
    const handlerReady = await navigation.waitForScanHandler(
      SCAN_HANDLER_TASK_START,
      15000,
    );
    if (!handlerReady) {
      const message = 'TaskStart не зарегистрировал scan handler';
      report.failStep(renderStepId, message, message);
      throw new Error(message);
    }
    report.passStep(renderStepId, 'TaskStart готов к сканированию');

    let level0Verified = autoTestData.counters.level_0?.verified ?? 0;
    let enteredSerialization = false;
    let verifiedCounter = state.count_verification;

    for (
      let aggregateNumber = 1;
      aggregateNumber <= SERIALIZATION_LVL0_AGG_TARGET;
      aggregateNumber += 1
    ) {
      if (shouldStop?.()) {
        throw new Error('Прогон остановлен пользователем');
      }

      let codesInAggregate = 0;
      let attemptNumber = 0;

      while (codesInAggregate < aggSize) {
        if (shouldStop?.()) {
          throw new Error('Прогон остановлен пользователем');
        }

        const scanIndex = store.autoTestData.index_scan;
        const listItem = autoTestData.list_dm[scanIndex];
        if (!listItem) {
          throw new Error(
            `Недостаточно кодов в list_dm для агрегата ${aggregateNumber}`,
          );
        }

        attemptNumber += 1;
        const scanStepId = report.startStep(
          `Агрегат ${aggregateNumber}: верификация [${codesInAggregate + 1}/${aggSize}] (попытка ${attemptNumber})`,
          TEST_CASE_ID,
        );

        try {
          const scanResult = await scanAndVerifyCode({
            ctx,
            store,
            task,
            listItem,
            scanStepId,
            enteredSerialization,
            verifiedCounter,
            codesInAggregate,
            aggSize,
            aggregateNumber,
          });

          if (scanResult.skipped) {
            continue;
          }

          enteredSerialization = scanResult.enteredSerialization;
          verifiedCounter = scanResult.verifiedCounter;
          codesInAggregate = scanResult.codesInAggregate;

          if (codesInAggregate < aggSize) {
            await delay(SERIALIZATION_SCAN_INTERVAL_MS);
          }
        } catch (error) {
          if (isAlreadySerializedError(error)) {
            markAlreadySerializedSkip(report, scanStepId, listItem.code);
            store.incrementIndexScan();
            await pauseAfterSerializationScan(delay);
            continue;
          }

          if (
            report.steps.find(step => step.id === scanStepId)?.status ===
            'pending'
          ) {
            report.failStep(
              scanStepId,
              error.message,
              String(error.stack || error),
            );
          }
          throw error;
        }
      }

      const aggStepId = report.startStep(
        `Агрегат ${aggregateNumber}: завершение агрегации 0 уровня`,
        TEST_CASE_ID,
      );

      try {
        if (store.noCompectControls?.complete) {
          await confirmNoCompectCheck(store, delay);
        }

        const expectedLevel0Verified = level0Verified + 1;
        await waitForAggregationComplete(store, delay, expectedLevel0Verified);

        level0Verified = store.incrementLevel0VerifiedCounter();

        const level0Assert = assertLevel0AggregationCounters(
          state_aggregation.structure_list_aggregation[0]?.verified,
          level0Verified,
          await apiRequest.checkCountAggr(task.taskid, 0),
        );
        if (!level0Assert.pass) {
          report.failStep(aggStepId, level0Assert.message, level0Assert.detail);
          throw new Error(level0Assert.message);
        }

        report.passStep(
          aggStepId,
          `level_0.verified=${level0Verified}, structure=${state_aggregation.structure_list_aggregation[0]?.verified}`,
        );
        await delay(500);
      } catch (error) {
        if (report.steps.find(step => step.id === aggStepId)?.status === 'pending') {
          report.failStep(aggStepId, error.message, String(error.stack || error));
        }
        throw error;
      }
    }

    const interruptStepId = report.startStep(
      'Прерывание сериализации',
      TEST_CASE_ID,
    );
    try {
      await confirmSerializationInterrupt(store, delay);
      await delay(500);
      report.passStep(interruptStepId, 'Сериализация прервана (Прервать)');
    } catch (error) {
      report.failStep(
        interruptStepId,
        error.message,
        String(error.stack || error),
      );
      throw error;
    }
  },
};

export default serializationDbLvl0AggTestCase;
