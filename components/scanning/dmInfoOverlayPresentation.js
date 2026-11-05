import {
  error,
  mastBlue,
  mastYellow,
  my_lite_grey,
  tasksGreen,
} from '../../style/var_style';

/** @typedef {{ color: string, label: string }} OverlayPresentation */

export const PENDING_OVERLAY = {
  color: my_lite_grey,
  label: '…',
};

/**
 * @param {unknown} dmInfoData
 */
export const isDmInfoMissing = dmInfoData => {
  if (dmInfoData == null || dmInfoData === undefined) {
    return true;
  }
  return JSON.stringify(dmInfoData) === '{}';
};

/**
 * @param {unknown} dmInfoData
 * @param {{ accentBlue?: string }} [options]
 * @returns {OverlayPresentation}
 */
export const overlayPresentationFromDmInfo = (
  dmInfoData,
  { accentBlue = mastBlue } = {},
) => {
  if (isDmInfoMissing(dmInfoData)) {
    return { color: error, label: 'Нет' };
  }
  const rawStatus = dmInfoData.status;
  const status = Number(rawStatus);
  if (Number.isNaN(status)) {
    return {
      color: my_lite_grey,
      label: rawStatus != null ? `ст ${rawStatus}` : 'ст ?',
    };
  }
  if (status === 50) {
    return { color: error, label: 'ст 50' };
  }
  if (status < 30) {
    return { color: mastYellow, label: `ст ${status}` };
  }
  if (status >= 30 && status < 50) {
    return { color: tasksGreen, label: `ст ${status}` };
  }
  if (status >= 51 && status <= 59) {
    return { color: my_lite_grey, label: `ст ${status}` };
  }
  if (status >= 60) {
    return { color: accentBlue, label: `ст ${status}` };
  }
  return { color: my_lite_grey, label: `ст ${status}` };
};
