import { STATUS_DM_ENTRIES } from '../service/state/status_dm_entries';
import { error, tasksGreen, my_lite_grey } from '../../style/var_style';

export const PENDING_SERIALIZATION_OVERLAY = {
  color: my_lite_grey,
  label: '…',
};

export const WAIT_SLOT_OVERLAY = {
  color: my_lite_grey,
  label: 'ожидание',
};

export const SUCCESS_SESSION_OVERLAY = {
  color: tasksGreen,
  label: 'ок',
};

/** @param {number} statusCode */
export const getStatusDmEntry = statusCode =>
  STATUS_DM_ENTRIES.find(s => s.status === statusCode);

/** @param {number} statusCode */
export const miniMsgForStatus = statusCode =>
  getStatusDmEntry(statusCode)?.miniMsg ?? '?';

/**
 * @param {{ ok?: boolean, statusCode?: number, acceptedSession?: boolean, fullMessage?: string }} result
 */
export const overlayPresentationFromSerializationResult = result => {
  if (result?.acceptedSession && result?.statusCode === 11) {
    return { color: tasksGreen, label: miniMsgForStatus(11) };
  }
  if (result?.ok) {
    return { color: tasksGreen, label: 'ок' };
  }
  if (result?.statusCode != null) {
    const entry = getStatusDmEntry(result.statusCode);
    return {
      color: error,
      label: entry?.miniMsg ?? String(result.statusCode),
    };
  }
  if (result?.waitSlot) {
    return WAIT_SLOT_OVERLAY;
  }
  return PENDING_SERIALIZATION_OVERLAY;
};

/**
 * Проверки сериализации (фрагмент checkResultCodeDM) без writeErrorCode.
 * @param {string} dm_id
 * @param {object} code dmInfo
 * @param {object} task
 */
export const evaluateSerializationCodeCheck = (dm_id, code, task) => {
  if (!code || JSON.stringify(code) === '{}') {
    return { ok: false, statusCode: 5 };
  }
  if (task?.use_printed_dm) {
    return { ok: true };
  }
  if (code.gtin !== task?.product?.gtin) {
    return { ok: false, statusCode: 1 };
  }
  if (code.status === 50) {
    return { ok: false, statusCode: 7 };
  }
  if (code.status >= 30) {
    return { ok: false, statusCode: 11 };
  }
  const taskCheck = code?.taskid ? code?.taskid : code?.task;
  if (taskCheck !== task?.taskid && !task?.use_printed_dm) {
    return { ok: false, statusCode: 8 };
  }
  return { ok: true };
};

export const fullMessageForStatus = (statusCode, dm) => {
  const entry = getStatusDmEntry(statusCode);
  if (!entry) {
    return '';
  }
  return `${entry.message} ${dm ?? ''}`.trim();
};
