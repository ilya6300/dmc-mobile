const QUERY_CONTROLS_TIMEOUT_MS = 15000;
const SERIALIZATION_SCREEN_TIMEOUT_MS = 15000;
const EXIT_SERIALIZATION_TIMEOUT_MS = 15000;
const NO_COMPECT_TIMEOUT_MS = 15000;

export const waitForQueryAggregationControls = async (store, delay) => {
  const started = Date.now();
  while (Date.now() - started < QUERY_CONTROLS_TIMEOUT_MS) {
    if (store.queryAggregationControls?.answerNo) {
      return true;
    }
    if (store.serializationPhase === 'serializing') {
      return false;
    }
    await delay(100);
  }
  throw new Error('Таймаут ожидания QueryTaskAgregation');
};

export const waitForSerializationScreen = async (store, delay) => {
  const started = Date.now();
  while (Date.now() - started < SERIALIZATION_SCREEN_TIMEOUT_MS) {
    if (store.serializationControls?.interrupt) {
      return true;
    }
    await delay(100);
  }
  throw new Error('Таймаут ожидания экрана сериализации');
};

export const waitForExitSerializationControls = async (store, delay) => {
  const started = Date.now();
  while (Date.now() - started < EXIT_SERIALIZATION_TIMEOUT_MS) {
    if (store.serializationControls?.confirmInterrupt) {
      return true;
    }
    await delay(100);
  }
  throw new Error('Таймаут ожидания ModalExitSerialization');
};

export const waitForNoCompectControls = async (store, delay) => {
  const started = Date.now();
  while (Date.now() - started < NO_COMPECT_TIMEOUT_MS) {
    if (store.noCompectControls?.complete) {
      return true;
    }
    await delay(100);
  }
  throw new Error('Таймаут ожидания NoCompectCheck');
};

export const answerQueryNoAggregation = async (store, delay) => {
  let queryShown = false;

  try {
    queryShown = await store.waitForQueryAggregation();
  } catch {
    queryShown = await waitForQueryAggregationControls(store, delay);
  }

  if (!queryShown) {
    return false;
  }

  const answerNo = store.queryAggregationControls?.answerNo;
  if (!answerNo) {
    throw new Error('QueryTaskAgregation: нет обработчика «Нет»');
  }

  await answerNo();
  await waitForSerializationScreen(store, delay);
  return true;
};

export const answerQueryLevel0Aggregation = async (store, delay) => {
  let queryShown = false;

  try {
    queryShown = await store.waitForQueryAggregation();
  } catch {
    queryShown = await waitForQueryAggregationControls(store, delay);
  }

  if (!queryShown) {
    return false;
  }

  const answerLevel = store.queryAggregationControls?.answerLevel;
  if (!answerLevel) {
    throw new Error('QueryTaskAgregation: нет обработчика выбора уровня');
  }

  await answerLevel(0);
  await waitForSerializationScreen(store, delay);
  return true;
};

export const confirmNoCompectCheck = async (store, delay) => {
  await waitForNoCompectControls(store, delay);
  const complete = store.noCompectControls?.complete;
  if (!complete) {
    throw new Error('NoCompectCheck: нет обработчика «Собрать»');
  }
  await complete();
};

export const confirmSerializationInterrupt = async (store, delay) => {
  const interrupt = store.serializationControls?.interrupt;
  if (!interrupt) {
    throw new Error('Serialization: нет обработчика открытия прерывания');
  }

  interrupt();
  await waitForExitSerializationControls(store, delay);

  const confirmInterrupt = store.serializationControls?.confirmInterrupt;
  if (!confirmInterrupt) {
    throw new Error('ModalExitSerialization: нет обработчика «Прервать»');
  }

  await confirmInterrupt();
};
