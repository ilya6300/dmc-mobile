import apiRequest from '../service/api/api.request';
import async_state from '../service/state/async_state';
import checkDm from '../agregation/check.dm';
import state from '../service/state/state';
import state_aggregation from '../service/state/state_aggregation';
import state_scan_code from '../service/state/state_scan_code';
import state_status from '../service/state/state_status';
import { parseGs1Weight } from '../service/utils/gs1Weight';
import {
  evaluateSerializationCodeCheck,
  fullMessageForStatus,
} from '../scanning/serializationScanStatus.utils';

/**
 * Сериализация одного КМ для массового режима камеры. Без scan_allowed / scanError.
 * @param {object} dm_id
 * @param {object} ctx
 * @returns {Promise<{ ok: boolean, statusCode?: number, fullMessage?: string, acceptedSession?: boolean }>}
 */
export async function serializationArrayUnit(dm_id, ctx) {
  const {
    task,
    onAggregateComplete,
    onScanSuccessMessage,
    onCompleteTasks,
    onMarkAccepted,
  } = ctx;

  const fail = (statusCode, dm = dm_id.dm) => ({
    ok: false,
    statusCode,
    fullMessage: fullMessageForStatus(statusCode, dm),
  });

  const parsedWeight = parseGs1Weight(
    dm_id.all_dm ?? `${dm_id.dm}${dm_id.tail ?? ''}`,
  );
  if (parsedWeight.found && !parsedWeight.valid) {
    return fail(12);
  }

  if (state.count_verification >= task.amount && !task?.use_printed_dm) {
    return fail(15);
  }

  let dmScan = await apiRequest.dmInfo(dm_id.dm);

  if (
    task.use_printed_dm &&
    task.use_printed_dm !== null &&
    JSON.stringify(dmScan) === '{}'
  ) {
    return fail(12);
  }

  if (dmScan === null) {
    dmScan = await apiRequest.dmInfo(dm_id.dm);
  }

  const lifeCode = await state.checkLifeCode(
    task.product.pg_name,
    dmScan?.emission_date,
  );
  if (lifeCode === 'expired') {
    return {
      ok: false,
      fullMessage: 'Срок жизни кода истёк!',
      statusCode: 3,
    };
  }

  const precheck = evaluateSerializationCodeCheck(dm_id.dm, dmScan, task);
  if (!precheck.ok) {
    return fail(precheck.statusCode);
  }

  const dateZ = new Date();
  const dateString = JSON.stringify(dateZ);
  const date = dateString.replace(/Z/g, '');
  const updateDM = {
    scandate: JSON.parse(date),
    taskid: task.taskid,
    status: 30,
  };
  if (dm_id.tail && dm_id.tail !== 'null') {
    updateDM.dm_tail = dm_id.tail.replace(/^/, '');
  }
  if (parsedWeight.found) {
    updateDM.weight = parsedWeight.grams;
  }

  async_state.url = `http://${async_state.server}:${async_state.port}/api/`;

  try {
    const patch_res = await apiRequest.patchDM(
      dm_id.dm,
      updateDM,
      'verified',
      task.taskid,
    );
    if (patch_res !== 200) {
      return fail(5);
    }

    onScanSuccessMessage?.(dm_id.dm);
    onMarkAccepted?.(dm_id.dm);
    await onCompleteTasks?.();

    if (
      state_aggregation.aggregationActive?.yes === true &&
      JSON.stringify(task.dimensions) !== '{}'
    ) {
      if (dmScan.aggregate !== null) {
        return fail(2);
      }
      const aggregationItem = { dm: dm_id.dm, check: true };
      const backendWeight = Number(dmScan.weight);
      if (
        dmScan.weight !== undefined &&
        dmScan.weight !== null &&
        dmScan.weight !== '' &&
        Number.isInteger(backendWeight) &&
        backendWeight >= 0
      ) {
        aggregationItem.weight = backendWeight;
      }
      const added = await state_aggregation.addDMGroup(
        aggregationItem,
        dm_id.tail,
      );
      if (added === false) {
        return fail(12);
      }
      if (
        state_aggregation.aggregationCollection.group.length ===
        state_aggregation.structure_list_aggregation[0]?.size
      ) {
        onAggregateComplete?.(undefined);
      }
    }

    return { ok: true };
  } catch (e) {
    console.error('serializationArrayUnit', dm_id.dm, e);
    return fail(5);
  }
}
