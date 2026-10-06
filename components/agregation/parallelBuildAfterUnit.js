import apiRequest from '../service/api/api.request';
import async_state from '../service/state/async_state';
import state from '../service/state/state';
import state_aggregation from '../service/state/state_aggregation';
import { getStructureByLevel } from './aggregationBuild.utils';

/**
 * После завершения unit на workLevel: non-parallel next или parallel L→L+1.
 * @param {{ setsPayload?: { type: 'sets' }, onResetMessage?: () => void, onResetQueryNoCompleteParent?: () => void }} options
 */
export async function runParallelBuildAfterUnit({
  setsPayload,
  onResetMessage,
  onResetQueryNoCompleteParent,
} = {}) {
  const workLevel = state_aggregation.aggregationCollection.level;

  if (!state_aggregation.isParallelBuildActive()) {
    const res = await state_aggregation.nextAggregation(
      workLevel,
      setsPayload,
    );
    if (res) {
      state_aggregation.resetCountAggr();
      onResetMessage?.();
    }
    return { done: true, parallel: false };
  }

  const parentLevel = state_aggregation.aggregationBuildTargetLevel;
  const activeLvl = state_aggregation.aggregationBuildActiveLvl;

  const nextProps =
    setsPayload && Number(activeLvl) === Number(workLevel)
      ? setsPayload
      : undefined;

  const res = await state_aggregation.nextAggregation(activeLvl, nextProps);
  const aggrID = await apiRequest.getAggregationID(
    state_aggregation.aggregationCollection.aggr_dm.replace(
      state.reg_x_tail,
      '',
    ),
  );

  if (!res) {
    return { done: false, parallel: true };
  }

  if (
    async_state.control_print_aggregation &&
    Number(activeLvl) === Number(parentLevel)
  ) {
    state_aggregation.finishParallelParentAfterBuild();
    state_aggregation.resetCountAggr();
    onResetQueryNoCompleteParent?.();
    onResetMessage?.();
    return { done: true, parallel: true, parentFinished: true };
  }

  const parentSize = getStructureByLevel(
    state_aggregation.structure_list_aggregation,
    parentLevel,
  )?.size;

  if (Number(parentLevel) === Number(workLevel) + 1) {
    if (
      state_aggregation.aggregation_counter_parent < parentSize &&
      Number(activeLvl) === Number(workLevel) &&
      aggrID
    ) {
      const checkParent = state_aggregation.addDMGroupParent(
        state_aggregation.aggregationCollection.aggr_dm,
        activeLvl,
        aggrID.weight,
      );
      if (
        checkParent &&
        state_aggregation.aggregation_counter_parent === parentSize
      ) {
        state_aggregation.setAggregationBuildActiveLvl(parentLevel);
        state.setParamrtersRetry('function', () =>
          state_aggregation.printCodeAggregation(parentLevel),
        );
        const printRes = await state_aggregation.printCodeAggregation(
          parentLevel,
        );
        if (!async_state.control_print_aggregation && printRes) {
          await state_aggregation.nextAggregation(parentLevel);
          state_aggregation.finishParallelParentAfterBuild();
          state_aggregation.resetCountAggr();
          onResetMessage?.();
        }
        return { done: true, parallel: true };
      }
    }
  }

  state_aggregation.resetCountAggr();
  onResetMessage?.();
  return { done: true, parallel: true };
}
