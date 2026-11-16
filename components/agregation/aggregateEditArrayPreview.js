import { mastBlue, tasksGreen, error } from '../../style/var_style';
import {
  isDmInfoMissing,
  overlayPresentationFromDmInfo,
  PENDING_OVERLAY,
} from '../scanning/dmInfoOverlayPresentation';
import {
  isDmInfoHit,
  isEmptyLinkage,
  resolveNestedChildInGroup,
} from './aggregateNestedRemoval';

/** @typedef {'pending' | 'resolved'} PreviewPhase */

export const AGGREGATE_EDIT_PREVIEW_MAX_CONCURRENT = 3;

const PREAGGR_RE = /PREAGGR_/;

/** @param {unknown} dmInfo */
const isPreaggrCode = dmInfo => {
  const values = [
    dmInfo?.unit_id,
    dmInfo?.parent_id,
    dmInfo?.aggregate,
    dmInfo?.dm,
    dmInfo?.all_dm,
  ];
  return values.some(v => typeof v === 'string' && PREAGGR_RE.test(v));
};

/** @param {unknown} dmInfo */
const isCodeNotInAggregate = dmInfo => {
  if (isPreaggrCode(dmInfo)) {
    return true;
  }
  const parentId = dmInfo?.parent_id;
  const aggregate = dmInfo?.aggregate;
  if (!isEmptyLinkage(parentId)) {
    return false;
  }
  if (!isEmptyLinkage(aggregate)) {
    return false;
  }
  return true;
};

/**
 * Подсказка «добавить» без check.dm (уровень/задание — только при нажатии).
 * @param {unknown} dmInfo
 * @param {boolean} aggr6080
 */
export const overlayAddLabelFromDmInfo = (dmInfo, aggr6080) => {
  if (isDmInfoMissing(dmInfo) || !isCodeNotInAggregate(dmInfo)) {
    return null;
  }
  const status = Number(dmInfo.status);
  if (Number.isNaN(status)) {
    return null;
  }
  if (status === 30) {
    return { color: tasksGreen, label: 'добавить' };
  }
  if (aggr6080 && (status === 60 || status === 80)) {
    return { color: tasksGreen, label: 'добавить' };
  }
  return null;
};

/**
 * Превью рамок для «Изменение агрегата» / «Быстрое изменение»: без мутации состава.
 * Код из текущего group — подпись локально; иначе — dmInfo как в инфо по коду.
 */
export class AggregateEditArrayPreviewQueue {
  /**
   * @param {{
   *   fetchDmInfo: (dm: string) => Promise<unknown>,
   *   fetchAggregate?: (dm: string) => Promise<unknown>,
   *   onSessionUpdate: (dm: string) => void,
   *   maxConcurrent?: number,
   *   accentBlue?: string,
 *   modeScanUnit: boolean,
 *   speedMode?: boolean,
 *   matchGroupItem: (dm: string) => { check?: boolean, new?: boolean } | undefined,
 *   getAggr6080?: () => boolean,
 *   getWorkLevel?: () => number,
 *   getGroup?: () => Array<{ dm?: string }>,
 *   checkSsccOr?: (dm: string) => string,
 * }} options
   */
  constructor({
    fetchDmInfo,
    fetchAggregate,
    onSessionUpdate,
    maxConcurrent = AGGREGATE_EDIT_PREVIEW_MAX_CONCURRENT,
    accentBlue = mastBlue,
    modeScanUnit,
    speedMode = false,
    matchGroupItem,
    getAggr6080 = () => false,
    getWorkLevel = () => 0,
    getGroup = () => [],
    checkSsccOr = dm => dm,
  }) {
    this.fetchDmInfo = fetchDmInfo;
    this.fetchAggregate = fetchAggregate;
    this.onSessionUpdate = onSessionUpdate;
    this.maxConcurrent = maxConcurrent;
    this.accentBlue = accentBlue;
    this.modeScanUnit = modeScanUnit;
    this.speedMode = speedMode;
    this.matchGroupItem = matchGroupItem;
    this.getAggr6080 = getAggr6080;
    this.getWorkLevel = getWorkLevel;
    this.getGroup = getGroup;
    this.checkSsccOr = checkSsccOr;
    /** @type {Map<string, { gen: number, previewStatus: PreviewPhase, kind: 'group' | 'remote', dmInfo?: unknown, dm_id: object, fetchFailed?: boolean }>} */
    this.sessions = new Map();
    /** @type {string[]} */
    this.pendingDms = [];
    this.inflight = 0;
  }

  setModeScanUnit(modeScanUnit) {
    this.modeScanUnit = modeScanUnit;
  }

  setSpeedMode(speedMode) {
    this.speedMode = speedMode;
  }

  setMatchGroupItem(matchGroupItem) {
    this.matchGroupItem = matchGroupItem;
  }

  setGetAggr6080(getAggr6080) {
    this.getAggr6080 = getAggr6080;
  }

  setGetWorkLevel(getWorkLevel) {
    this.getWorkLevel = getWorkLevel;
  }

  setGetGroup(getGroup) {
    this.getGroup = getGroup;
  }

  setCheckSsccOr(checkSsccOr) {
    this.checkSsccOr = checkSsccOr;
  }

  /** @param {object} dm_id parsed scan payload */
  touch(dm_id) {
    const dm = dm_id?.dm;
    if (!dm) {
      return;
    }
    const groupItem = this.matchGroupItem(dm);
    const existing = this.sessions.get(dm);
    if (existing) {
      existing.dm_id = dm_id;
      const nextKind = groupItem ? 'group' : 'remote';
      if (existing.kind === 'remote' && nextKind === 'group') {
        existing.kind = 'group';
        existing.previewStatus = 'resolved';
        existing.dmInfo = undefined;
        this.onSessionUpdate(dm);
      } else if (existing.kind === 'group' && nextKind === 'remote') {
        existing.kind = 'remote';
        if (existing.previewStatus === 'resolved' && !existing.dmInfo) {
          existing.previewStatus = 'pending';
          this.pendingDms.push(dm);
          this.drain();
        } else {
          this.onSessionUpdate(dm);
        }
      }
      return;
    }

    if (groupItem) {
      this.sessions.set(dm, {
        gen: 1,
        previewStatus: 'resolved',
        kind: 'group',
        dm_id,
      });
      this.onSessionUpdate(dm);
      return;
    }

    this.sessions.set(dm, {
      gen: 1,
      previewStatus: 'pending',
      kind: 'remote',
      dmInfo: undefined,
      dm_id,
    });
    this.pendingDms.push(dm);
    this.drain();
  }

  /** @param {string} dm */
  dropSession(dm) {
    const session = this.sessions.get(dm);
    if (!session) {
      return;
    }
    session.gen += 1;
    this.sessions.delete(dm);
    this.pendingDms = this.pendingDms.filter(d => d !== dm);
  }

  /** @param {string} dm */
  getCachedDmId(dm) {
    return this.sessions.get(dm)?.dm_id;
  }

  /** @param {string} dm @param {string} defaultColor */
  overlayPresentationFor(dm, defaultColor) {
    const session = this.sessions.get(dm);
    if (!session) {
      return { color: defaultColor, label: '…' };
    }
    if (session.kind === 'group') {
      const item = this.matchGroupItem(dm);
      if (!item) {
        return PENDING_OVERLAY;
      }
      if (this.speedMode) {
        if (item.new) {
          return { color: error, label: 'уже' };
        }
        return { color: tasksGreen, label: 'изъять' };
      }
      if (item.new) {
        return { color: error, label: 'уже' };
      }
      if (!item.check) {
        return {
          color: tasksGreen,
          label: this.modeScanUnit ? 'изъять' : 'проверить',
        };
      }
      return { color: error, label: 'уже' };
    }
    if (session.previewStatus === 'pending') {
      return PENDING_OVERLAY;
    }
    if (session.fetchFailed) {
      return overlayPresentationFromDmInfo(undefined, {
        accentBlue: this.accentBlue,
      });
    }
    const nestedChild = resolveNestedChildInGroup({
      level: this.getWorkLevel(),
      group: this.getGroup(),
      dmInfo: session.dmInfo,
      checkSsccOr: this.checkSsccOr,
    });
    if (nestedChild) {
      if (this.speedMode) {
        if (nestedChild.new) {
          return { color: error, label: 'уже' };
        }
        return { color: tasksGreen, label: 'изъять' };
      }
      if (nestedChild.new) {
        return { color: error, label: 'уже' };
      }
      if (!nestedChild.check) {
        return {
          color: tasksGreen,
          label: this.modeScanUnit ? 'изъять' : 'проверить',
        };
      }
      return { color: error, label: 'уже' };
    }
    const addHint = overlayAddLabelFromDmInfo(
      session.dmInfo,
      Boolean(this.getAggr6080()),
    );
    if (addHint) {
      return addHint;
    }
    return overlayPresentationFromDmInfo(session.dmInfo, {
      accentBlue: this.accentBlue,
    });
  }

  drain() {
    while (this.inflight < this.maxConcurrent && this.pendingDms.length > 0) {
      const dm = this.pendingDms.shift();
      const session = this.sessions.get(dm);
      if (!session || session.kind !== 'remote') {
        continue;
      }
      const gen = session.gen;
      this.inflight += 1;
      const resolveRemoteInfo = async () => {
        let data = await this.fetchDmInfo(dm);
        if (!isDmInfoHit(data) && this.fetchAggregate) {
          const aggr = await this.fetchAggregate(dm);
          if (isDmInfoHit(aggr)) {
            data = aggr;
          }
        }
        return data;
      };
      resolveRemoteInfo()
        .then(data => {
          const current = this.sessions.get(dm);
          if (!current || current.gen !== gen || current.kind !== 'remote') {
            return;
          }
          current.dmInfo = data;
          current.previewStatus = 'resolved';
          current.fetchFailed = false;
          this.onSessionUpdate(dm);
        })
        .catch(() => {
          const current = this.sessions.get(dm);
          if (!current || current.gen !== gen || current.kind !== 'remote') {
            return;
          }
          current.dmInfo = undefined;
          current.previewStatus = 'resolved';
          current.fetchFailed = true;
          this.onSessionUpdate(dm);
        })
        .finally(() => {
          this.inflight -= 1;
          this.drain();
        });
    }
  }
}
