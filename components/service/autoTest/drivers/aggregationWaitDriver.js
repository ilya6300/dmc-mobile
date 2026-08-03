import state_aggregation from '../../state/state_aggregation';

export const waitForAggregationComplete = async (
  store,
  delay,
  expectedVerified,
  timeoutMs = 120000,
) => {
  store.prepareNextAggregationWait(timeoutMs);

  const waiterPromise = store.waitForNextAggregation();

  const pollPromise = (async () => {
    const started = Date.now();
    while (Date.now() - started < timeoutMs) {
      const verified =
        state_aggregation.structure_list_aggregation[0]?.verified;
      const groupLength =
        state_aggregation.aggregationCollection?.group?.length ?? 0;
      if (verified != null && verified >= expectedVerified) {
        return { level: 0, verified, source: 'poll' };
      }
      if (
        groupLength === 0 &&
        verified != null &&
        verified >= expectedVerified
      ) {
        return { level: 0, verified, source: 'poll-group-reset' };
      }
      await delay(300);
    }
    throw new Error(
      `Таймаут ожидания завершения агрегации (ожидался verified >= ${expectedVerified})`,
    );
  })();

  return Promise.race([waiterPromise, pollPromise]);
};
