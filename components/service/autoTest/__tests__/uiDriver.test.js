jest.mock('../../state/state_scan_code', () => ({
  __esModule: true,
  default: { scaningCode: jest.fn(raw => ({ dm: raw })) },
}));

import {
  answerQueryLevel0Aggregation,
  answerQueryNoAggregation,
  confirmSerializationInterrupt,
} from '../drivers/uiDriver';

describe('uiDriver', () => {
  const delay = jest.fn().mockResolvedValue(undefined);

  it('должен вызывать answerNo и ждать экран сериализации', async () => {
    const answerNo = jest.fn().mockResolvedValue(undefined);
    const store = {
      queryAggregationControls: { answerNo },
      serializationControls: null,
      serializationPhase: 'queryAggregation',
      waitForQueryAggregation: jest.fn().mockResolvedValue(true),
    };

    const waitPromise = answerQueryNoAggregation(store, delay);

    await delay();
    store.serializationControls = { interrupt: jest.fn() };
    await delay();

    const result = await waitPromise;
    expect(result).toBe(true);
    expect(answerNo).toHaveBeenCalled();
  });

  it('должен вызывать answerLevel(0) и ждать экран сериализации', async () => {
    const answerLevel = jest.fn().mockResolvedValue(undefined);
    const store = {
      queryAggregationControls: { answerLevel },
      serializationControls: null,
      serializationPhase: 'queryAggregation',
      waitForQueryAggregation: jest.fn().mockResolvedValue(true),
    };

    const waitPromise = answerQueryLevel0Aggregation(store, delay);

    await delay();
    store.serializationControls = { interrupt: jest.fn() };
    await delay();

    const result = await waitPromise;
    expect(result).toBe(true);
    expect(answerLevel).toHaveBeenCalledWith(0);
  });

  it('должен возвращать false если диалог агрегации не нужен', async () => {
    const store = {
      queryAggregationControls: null,
      serializationControls: { interrupt: jest.fn() },
      serializationPhase: 'serializing',
      waitForQueryAggregation: jest
        .fn()
        .mockRejectedValue(new Error('skip')),
    };

    const result = await answerQueryNoAggregation(store, delay);
    expect(result).toBe(false);
  });

  it('должен открыть модалку и нажать «Прервать»', async () => {
    const confirmInterrupt = jest.fn().mockResolvedValue(undefined);
    const store = {
      serializationControls: {
        interrupt: jest.fn(() => {
          store.serializationControls.confirmInterrupt = confirmInterrupt;
        }),
      },
    };

    await confirmSerializationInterrupt(store, delay);

    expect(store.serializationControls.interrupt).toHaveBeenCalled();
    expect(confirmInterrupt).toHaveBeenCalled();
  });
});
