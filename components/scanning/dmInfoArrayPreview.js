import {
  isDmInfoMissing,
  overlayPresentationFromDmInfo,
  PENDING_OVERLAY,
} from './dmInfoOverlayPresentation';

/** @typedef {'pending' | 'resolved'} PreviewPhase */

/**
 * @deprecated используйте overlayPresentationFromDmInfo
 * @param {object | null | undefined} dmInfoData
 */
export const classifyPreviewStatus = dmInfoData => {
  if (
    dmInfoData == null ||
    dmInfoData === undefined ||
    JSON.stringify(dmInfoData) === '{}'
  ) {
    return 'red';
  }
  if (Number(dmInfoData.status) === 50) {
    return 'red';
  }
  return 'green';
};

export const ARRAY_PREVIEW_MAX_CONCURRENT = 3;
export const ARRAY_CODE_SESSION_STALE_MS = 5000;

/**
 * Очередь беглых dmInfo с лимитом параллельных запросов и сессиями по dm.
 */
export class DmInfoArrayPreviewQueue {
  /**
   * @param {{ fetchDmInfo: (dm: string) => Promise<unknown>, fetchAggregate?: (dm: string) => Promise<unknown>, onSessionUpdate: (dm: string) => void, maxConcurrent?: number, accentBlue?: string }} options
   */
  constructor({
    fetchDmInfo,
    fetchAggregate,
    onSessionUpdate,
    maxConcurrent = ARRAY_PREVIEW_MAX_CONCURRENT,
    accentBlue,
  }) {
    this.fetchDmInfo = fetchDmInfo;
    this.fetchAggregate = fetchAggregate;
    this.onSessionUpdate = onSessionUpdate;
    this.maxConcurrent = maxConcurrent;
    this.accentBlue = accentBlue;
    /** @type {Map<string, { gen: number, previewStatus: PreviewPhase, dmInfo: unknown, dm_id: object, fetchFailed?: boolean }>} */
    this.sessions = new Map();
    /** @type {string[]} */
    this.pendingDms = [];
    this.inflight = 0;
  }

  /** @param {object} dm_id parsed scan payload */
  touch(dm_id) {
    const dm = dm_id?.dm;
    if (!dm) {
      return;
    }
    const existing = this.sessions.get(dm);
    if (existing) {
      existing.dm_id = dm_id;
      return;
    }
    this.sessions.set(dm, {
      gen: 1,
      previewStatus: 'pending',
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

  /** @param {string} dm @returns {'pending' | 'resolved'} */
  getPreviewStatus(dm) {
    return this.sessions.get(dm)?.previewStatus ?? 'pending';
  }

  /** @param {string} dm */
  getCachedDmInfo(dm) {
    return this.sessions.get(dm)?.dmInfo;
  }

  /** @param {string} dm */
  getCachedDmId(dm) {
    return this.sessions.get(dm)?.dm_id;
  }

  /**
   * @param {string} dm
   * @param {string} defaultColor
   */
  overlayPresentationFor(dm, defaultColor) {
    const session = this.sessions.get(dm);
    if (!session || session.previewStatus === 'pending') {
      return PENDING_OVERLAY;
    }
    if (session.fetchFailed) {
      return overlayPresentationFromDmInfo(undefined, {
        accentBlue: this.accentBlue,
      });
    }
    return overlayPresentationFromDmInfo(session.dmInfo, {
      accentBlue: this.accentBlue,
    });
  }

  /** @param {string} dm @param {string} defaultColor @param {string} green @param {string} red */
  borderColorFor(dm, defaultColor, green, red) {
    return this.overlayPresentationFor(dm, defaultColor).color;
  }

  drain() {
    while (this.inflight < this.maxConcurrent && this.pendingDms.length > 0) {
      const dm = this.pendingDms.shift();
      const session = this.sessions.get(dm);
      if (!session) {
        continue;
      }
      const gen = session.gen;
      this.inflight += 1;
      this.fetchDmInfo(dm)
        .then(async data => {
          let resolved = data;
          if (isDmInfoMissing(resolved) && this.fetchAggregate) {
            try {
              const aggr = await this.fetchAggregate(dm);
              if (!isDmInfoMissing(aggr)) {
                resolved = aggr;
              }
            } catch {
              // оставляем resolved как ответ dmInfo
            }
          }
          const current = this.sessions.get(dm);
          if (!current || current.gen !== gen) {
            return;
          }
          current.dmInfo = resolved;
          current.previewStatus = 'resolved';
          current.fetchFailed = false;
          this.onSessionUpdate(dm);
        })
        .catch(() => {
          const current = this.sessions.get(dm);
          if (!current || current.gen !== gen) {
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
