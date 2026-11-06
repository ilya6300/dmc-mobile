import apiRequest from '../service/api/api.request';
import async_state from '../service/state/async_state';
import state from '../service/state/state';
import state_aggregation from '../service/state/state_aggregation';
import state_debug from '../service/state/state_debug';
import { tasksGreen } from '../../style/var_style';
import { parseGs1Weight } from '../service/utils/gs1Weight';
import { fullMessageForStatus } from '../scanning/serializationScanStatus.utils';

const checkPreaggr = dm => {
  if (
    /PREAGGR_/.test(dm?.unit_id) ||
    /PREAGGR_/.test(dm?.parent_id) ||
    /PREAGGR_/.test(dm?.aggregate)
  ) {
    return true;
  }
  return false;
};

const checkStatusCodeAddGroup = (group, code) => {
  if (
    group?.length !== 0 &&
    state_aggregation.agregationLoading
  ) {
    if (code.status !== group[0].status) {
      return false;
    }
  }
  return true;
};

const fail = (statusCode, dm) => ({
  ok: false,
  statusCode,
  fullMessage: fullMessageForStatus(statusCode, dm),
});

/**
 * Один КМ для массовой камеры на экране сбора агрегата (new + agregationLoading).
 * Без writeErrorCode / scan_allowed / общего checkDm.result.
 * @param {object} dm_id объект от scaningCode
 * @param {{
 *   onMarkAccepted?: (dm: string) => void,
 *   addAcceptedCode: (dm: string, tail: unknown, res: object) => Promise<void>,
 *   onNeedAlienConfirm?: (dm_id: object, res: object) => void,
 *   onNeedModal6080?: (dm_id: object, res: object) => void,
 * }} ctx
 */
export async function aggregationArrayUnit(dm_id, ctx) {
  const {
    onMarkAccepted,
    addAcceptedCode,
    onNeedAlienConfirm,
    onNeedModal6080,
  } = ctx;
  const dmStr = dm_id?.dm;
  if (!dmStr) {
    return fail(5, '');
  }

  const parsedWeight = parseGs1Weight(
    dm_id.all_dm ?? `${dm_id.dm}${dm_id.tail ?? ''}`,
  );
  if (parsedWeight.found && !parsedWeight.valid) {
    return fail(12, dmStr);
  }

  const resultShape = {
    _dm: null,
    alienTask: false,
  };

  try {
    const dup = state_aggregation.aggregationCollection.group.find(
      dm =>
        dm.dm === dmStr ||
        dm.dm === `00${dmStr}` ||
        `00${dm.dm}` === dmStr,
    );
    if (dup) {
      return fail(16, dmStr);
    }

    if (
      state_aggregation.aggregation_counter ===
      state_aggregation.aggregationCollection.size
    ) {
      return {
        ok: false,
        statusCode: 15,
        fullMessage: 'Агрегат полностью собран',
      };
    }

    state_aggregation.setParameters('status_scan_dm', 0);

    let code = await apiRequest.dmInfo(dmStr);

    if (
      state_aggregation.type_aggretion !== 'new' &&
      code !== undefined &&
      code !== null &&
      JSON.stringify(code) !== '{}' &&
      !state_aggregation.agregationLoading
    ) {
      return fail(17, dmStr);
    }

    if (code === null || JSON.stringify(code) === '{}') {
      code = await apiRequest.getAggregationID(dmStr);
      if (!code || JSON.stringify(code) === '{}') {
        return fail(5, dmStr);
      }
    }

    if (code.status < 30) {
      return fail(22, '');
    }
    if (code.status === 50) {
      return fail(7, '');
    }

    const group = state_aggregation.aggregationCollection.group;

    if (!checkStatusCodeAddGroup(group, code)) {
      return fail(21, '');
    }

    if (code?.unit_id) {
      code.dm = code.unit_id;
    } else {
      code.parent_id = code.aggregate;
    }

    state_aggregation.setParameters('status_scan_dm', code.status);

    const downLvl =
      state_aggregation.aggregationCollection.level - 1 < 0
        ? 0
        : state_aggregation.aggregationCollection.level - 1;
    const boolean = false;

    if (
      downLvl !== code.level &&
      code.level !== undefined &&
      state_aggregation.aggregationCollection.level > 0 &&
      state_aggregation.agregationLoading
    ) {
      return fail(6, dmStr);
    }
    if (
      state_aggregation.aggregationCollection.level === 0 &&
      code.level >= 0 &&
      !boolean &&
      state_aggregation.agregationLoading
    ) {
      return fail(6, dmStr);
    }
    if (
      code.level >= state_aggregation.aggregationCollection.level &&
      boolean &&
      state_aggregation.agregationLoading
    ) {
      return fail(6, dmStr);
    }
    if (
      state_aggregation.aggregationCollection.level > 0 &&
      code.level === undefined &&
      state_aggregation.agregationLoading
    ) {
      return fail(6, dmStr);
    }
    if (
      code.parent_id !== null &&
      !checkPreaggr(code) &&
      state_aggregation.agregationLoading &&
      boolean &&
      code.parent_id !== ''
    ) {
      return fail(2, dmStr);
    }
    if (
      code.parent_id !== null &&
      !checkPreaggr(code.parent_id) &&
      state_aggregation.type_aggretion === 'new' &&
      code.parent_id !== ''
    ) {
      return fail(2, dmStr);
    }
    if (checkPreaggr(code) && state_aggregation.agregationLoading) {
      return fail(20, dmStr);
    }
    if (checkPreaggr(code) && state_aggregation.type_aggretion === 'new') {
      return fail(20, dmStr);
    }
    if (code.status < 30) {
      return fail(3, code.status);
    }

    if (
      code.status !== 30 &&
      code.status !== 70 &&
      !async_state.aggr_60_80 &&
      !state_aggregation.agregationLoading
    ) {
      return fail(3, code.status);
    }

    if (
      (state_aggregation.structure_list_aggregation.length - 1 ===
        code.level ||
        state_aggregation.structure_list_aggregation.length === 0) &&
      state_aggregation.type_aggretion === 'new' &&
      !state_aggregation.aggregationCollection.currentDimension
    ) {
      return fail(10, dmStr);
    }

    if (
      code.status > 30 &&
      code.status !== 70 &&
      async_state.aggr_60_80 &&
      !state_aggregation.agregationLoading &&
      state_aggregation.type_aggretion === 'new'
    ) {
      resultShape._dm = code;
      onNeedModal6080?.(dm_id, resultShape);
      state.setParameters('modal_60_80', true);
      return fail(3, code.status);
    }

    if (
      code.status > 30 &&
      code.status !== 70 &&
      !boolean &&
      !state_aggregation.agregationLoading
    ) {
      return fail(3, code.status);
    }

    if (state_aggregation.aggregationCollection.level > 0) {
      let lenghtAggr = null;
      if (code.level === 0) {
        lenghtAggr = await apiRequest.getAggregateList(dmStr);
      } else {
        lenghtAggr = await apiRequest.getAllAggregates(dmStr);
      }
      if (
        (lenghtAggr?.length === 0 || !lenghtAggr) &&
        state_aggregation.agregationLoading
      ) {
        return fail(19, dmStr);
      }
      if (
        (lenghtAggr?.length === 0 || !lenghtAggr) &&
        state_aggregation.type_aggretion === 'new'
      ) {
        return fail(24, dmStr);
      }
    }

    if (
      state_aggregation.aggregationCollection.task !== code.taskid &&
      !state_aggregation.ignor_tasks
    ) {
      return fail(8, code.taskid);
    }

    resultShape._dm = code;

    if (
      state_aggregation.aggregationCollection.task !== code.taskid &&
      state_aggregation.ignor_tasks
    ) {
      state_debug.addRowDebugAction(
        `Агрегация ${state_aggregation.aggregationCollection.task}`,
        `КМ ${dmStr} из другого задание. Добавление разрешено`,
        tasksGreen,
      );
      resultShape.alienTask = true;
      if (!state_aggregation.save_ignor_tasks) {
        onNeedAlienConfirm?.(dm_id, resultShape);
        return fail(8, code.taskid);
      }
    } else {
      state_debug.addRowDebugAction(
        `Агрегация ${state_aggregation.aggregationCollection.task}`,
        `${dmStr} отсканирован в агрегат (пока не собран)`,
        tasksGreen,
      );
    }

    const dmToAdd = resultShape._dm?.dm ?? dmStr;
    await addAcceptedCode(dmToAdd, dm_id.tail, resultShape);
    onMarkAccepted?.(dmToAdd);
    return { ok: true };
  } catch (e) {
    console.error('aggregationArrayUnit', dmStr, e);
    return fail(5, dmStr);
  }
}
