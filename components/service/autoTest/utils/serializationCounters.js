import state from '../../state/state';
import apiRequest from '../../api/api.request';
import { assertSerializationCounters } from '../engine/assertionEngine';

export const syncStoreDmVerifiedFromState = store => {
  const verified = state.count_verification;
  store.setAutoTestData({
    counters: {
      ...store.autoTestData.counters,
      dm: {
        ...store.autoTestData.counters.dm,
        verified,
      },
    },
  });
  return verified;
};

export const verifySerializationCountersAfterPatch = async (
  task,
  baselineVerified,
) => {
  const expectedVerified = baselineVerified + 1;
  const dbCount = await apiRequest.checkCountDM(task.taskid);
  return assertSerializationCounters(
    state.count_verification,
    expectedVerified,
    dbCount,
  );
};
