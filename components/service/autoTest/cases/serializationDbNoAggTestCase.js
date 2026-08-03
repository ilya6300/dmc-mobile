import {
  ROUTE_TASKS,
  SCAN_HANDLER_SERIALIZATION,
  SCAN_HANDLER_TASK_START,
  SERIALIZATION_SCAN_COUNT,
  SERIALIZATION_SCAN_INTERVAL_MS,
} from '../utils/constants';
import { assertRouteActive, assertSerializationCounters } from '../engine/assertionEngine';
import { isAlreadySerializedError } from '../utils/serializationErrors';
import {
  syncStoreDmVerifiedFromState,
  verifySerializationCountersAfterPatch,
} from '../utils/serializationCounters';
import settingsDriver from '../drivers/settingsDriver';
import { answerQueryNoAggregation, confirmSerializationInterrupt } from '../drivers/uiDriver';
import state from '../../state/state';

const markAlreadySerializedSkip = (report, stepId, code) => {
  report.skipStep(
    stepId,
    'Код уже верифицирован — пропуск',
    `Код: ${code}`,
  );
};

const pauseAfterSerializationScan = delay =>
  delay(SERIALIZATION_SCAN_INTERVAL_MS);

const formatScanStepMessage = ({
  listItem,
  successfulVerifications,
  total,
  verifiedCounter,
  patchResult,
}) => {
  const parts = [
    `Код: ${listItem.code}`,
    `верификация ${successfulVerifications}/${total}`,
    `counters.dm.verified=${verifiedCounter}`,
    `state.count_verification=${state.count_verification}`,
  ];
  if (patchResult?.dm) {
    parts.push(`patchDM: ${patchResult.dm}`);
  }
  if (patchResult?.status) {
    parts.push(`status: ${patchResult.status}`);
  }
  return parts.join(' | ');
};

const serializationDbNoAggTestCase = {
  id: 'serialization-db-no-agg',
  name: 'Сериализация: коды в БД, без агрегации',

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
    return true;
  },

  run: async ctx => {
    const { store, navigation, scanner, report, delay, shouldStop } = ctx;
    const { autoTestData } = store;
    const task = autoTestData.task;

    const prepStepId = report.startStep(
      'Подготовка сериализации',
      'serialization-db-no-agg',
    );
    store.closeDmInfoResult?.();
    await settingsDriver.ensureModeScanToPrintStatus();
    report.passStep(prepStepId, 'mode_scan_to_print_status=true');

    const routeStepId = report.startStep(
      'Переход на «Сериализация»',
      'serialization-db-no-agg',
    );
    navigation.navigateTo(ROUTE_TASKS);
    const routeReady = await navigation.waitForRoute(ROUTE_TASKS);
    const routeAssert = assertRouteActive(routeReady, ROUTE_TASKS);
    if (!routeAssert.pass) {
      report.failStep(routeStepId, routeAssert.message, routeAssert.detail);
      throw new Error(routeAssert.message);
    }
    report.passStep(routeStepId, routeAssert.message);

    const renderStepId = report.startStep(
      'Ожидание TaskStart',
      'serialization-db-no-agg',
    );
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

    let successfulVerifications = 0;
    let enteredSerialization = false;
    let attemptNumber = 0;

    while (successfulVerifications < SERIALIZATION_SCAN_COUNT) {
      if (shouldStop?.()) {
        throw new Error('Прогон остановлен пользователем');
      }

      const scanIndex = store.autoTestData.index_scan;
      const listItem = autoTestData.list_dm[scanIndex];
      if (!listItem) {
        throw new Error(
          `Недостаточно кодов в list_dm: нужно ещё ${
            SERIALIZATION_SCAN_COUNT - successfulVerifications
          } успешных верификаций`,
        );
      }

      attemptNumber += 1;
      const scanStepId = report.startStep(
        `Верификация [${successfulVerifications + 1}/${SERIALIZATION_SCAN_COUNT}] (попытка ${attemptNumber})`,
        'serialization-db-no-agg',
      );

      try {
        store.prepareSerializationWaits();
        let baselineVerified;

        if (!enteredSerialization) {
          store.setAutoAnswerNoAggregation(true);
          const enterPromise = store.waitForEnterSerialization();
          try {
            await scanner.scan(listItem.code, SCAN_HANDLER_TASK_START);
            await enterPromise;
          } catch (error) {
            if (isAlreadySerializedError(error)) {
              markAlreadySerializedSkip(report, scanStepId, listItem.code);
              store.incrementIndexScan();
              await pauseAfterSerializationScan(delay);
              continue;
            }
            throw error;
          }

          const queryShown = await answerQueryNoAggregation(store, delay);
          store.setAutoAnswerNoAggregation(false);
          if (queryShown) {
            await delay(400);
          } else if (store.serializationPhase !== 'serializing') {
            throw new Error(
              'Не выбран режим сериализации без агрегации (QueryTaskAgregation)',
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
            throw new Error(
              'Serialization не зарегистрировал scan handler',
            );
          }
          try {
            await scanner.scan(listItem.code, SCAN_HANDLER_SERIALIZATION);
          } catch (error) {
            if (isAlreadySerializedError(error)) {
              markAlreadySerializedSkip(report, scanStepId, listItem.code);
              store.incrementIndexScan();
              await pauseAfterSerializationScan(delay);
              continue;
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
            continue;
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
            continue;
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

        const verifiedCounter = syncStoreDmVerifiedFromState(store);
        store.incrementIndexScan();
        successfulVerifications += 1;
        report.passStep(
          scanStepId,
          formatScanStepMessage({
            listItem,
            successfulVerifications,
            total: SERIALIZATION_SCAN_COUNT,
            verifiedCounter,
            patchResult,
          }),
        );

        if (successfulVerifications < SERIALIZATION_SCAN_COUNT) {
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
          report.steps.find(step => step.id === scanStepId)?.status === 'pending'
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

    const interruptStepId = report.startStep(
      'Прерывание сериализации',
      'serialization-db-no-agg',
    );
    try {
      await confirmSerializationInterrupt(store, delay);
      await delay(500);
      report.passStep(interruptStepId, 'Сериализация прервана (Прервать)');
    } catch (error) {
      report.failStep(interruptStepId, error.message, String(error.stack || error));
      throw error;
    }
  },
};

export default serializationDbNoAggTestCase;
