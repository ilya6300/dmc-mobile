import {
  overlayPresentationFromSerializationResult,
  PENDING_SERIALIZATION_OVERLAY,
  SUCCESS_SESSION_OVERLAY,
  fullMessageForStatus,
} from './serializationScanStatus.utils';

export const SERIALIZATION_ARRAY_MAX_CONCURRENT = 2;

/**
 * Очередь массовой сериализации с камеры: рамки miniMsg, лимит слотов агрегата.
 */
export class SerializationArrayScanQueue {
  /**
   * @param {{
   *   processScan: (dm_id: object) => Promise<object>,
   *   canStartScan: (dm_id: object) => { allowed: boolean, waitSlot?: boolean, statusCode?: number },
   *   onSessionUpdate: (dm: string) => void,
   *   maxConcurrent?: number,
   * }} options
   */
  constructor({
    processScan,
    canStartScan,
    onSessionUpdate,
    maxConcurrent = SERIALIZATION_ARRAY_MAX_CONCURRENT,
  }) {
    this.processScan = processScan;
    this.canStartScan = canStartScan;
    this.onSessionUpdate = onSessionUpdate;
    this.maxConcurrent = maxConcurrent;
    /** @type {Map<string, { gen: number, phase: string, result?: object, dm_id: object, fullMessage?: string }>} */
    this.sessions = new Map();
    /** @type {Set<string>} */
    this.acceptedDms = new Set();
    /** @type {string | null} */
    this.seedDm = null;
    /** @type {string[]} */
    this.pendingDms = [];
    this.inflight = 0;
    this.reservedSlots = 0;
  }

  setSeedDm(dm) {
    this.seedDm = dm ?? null;
    if (dm) {
      this.acceptedDms.add(dm);
      this.upsertSessionResult(dm, {
        ok: true,
        acceptedSession: true,
        statusCode: 11,
        fullMessage: '',
      });
    }
  }

  markAccepted(dm) {
    if (!dm) {
      return;
    }
    this.acceptedDms.add(dm);
  }

  releaseReservedSlot() {
    if (this.reservedSlots > 0) {
      this.reservedSlots -= 1;
    }
    this.drain();
  }

  reserveSlot() {
    this.reservedSlots += 1;
  }

  resolveAcceptedPresentation() {
    return SUCCESS_SESSION_OVERLAY;
  }

  isDmAccepted(dm) {
    return this.acceptedDms.has(dm);
  }

  /** @param {object} dm_id */
  touch(dm_id) {
    const dm = dm_id?.dm;
    if (!dm) {
      return;
    }
    if (this.isDmAccepted(dm)) {
      return;
    }
    const session = this.sessions.get(dm);
    if (session) {
      session.dm_id = dm_id;
      if (session.phase === 'wait') {
        this.tryPromoteWait(dm);
      }
      return;
    }
    this.sessions.set(dm, {
      gen: 1,
      phase: 'pending',
      dm_id,
    });
    this.pendingDms.push(dm);
    this.onSessionUpdate(dm);
    this.drain();
  }

  tryPromoteWait(dm) {
    const session = this.sessions.get(dm);
    if (!session || session.phase !== 'wait') {
      return;
    }
    const gate = this.canStartScan(session.dm_id);
    if (gate.allowed) {
      session.phase = 'pending';
      this.pendingDms.push(dm);
      this.drain();
    }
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

  upsertSessionResult(dm, result) {
    const session = this.sessions.get(dm);
    const fullMessage =
      result?.fullMessage ??
      (result?.statusCode != null
        ? fullMessageForStatus(result.statusCode, dm)
        : '');
    const payload = {
      gen: session?.gen ?? 1,
      phase: 'resolved',
      result,
      dm_id: session?.dm_id ?? { dm },
      fullMessage,
    };
    this.sessions.set(dm, payload);
    this.onSessionUpdate(dm);
  }

  /** @param {string} dm */
  getSessionFullMessage(dm) {
    const session = this.sessions.get(dm);
    if (!session) {
      return '';
    }
    if (session.fullMessage) {
      return session.fullMessage;
    }
    if (session.result?.ok) {
      return `КМ ${dm} успешно отсканирован`;
    }
    if (session.result?.statusCode != null) {
      return fullMessageForStatus(session.result.statusCode, dm);
    }
    return '';
  }

  /** @param {string} dm @param {string} defaultColor */
  overlayPresentationFor(dm, defaultColor) {
    const session = this.sessions.get(dm);
    if (!session) {
      return { color: defaultColor, label: '…' };
    }
    if (session.phase === 'pending' || session.phase === 'processing') {
      return PENDING_SERIALIZATION_OVERLAY;
    }
    if (session.phase === 'wait') {
      return overlayPresentationFromSerializationResult({ waitSlot: true });
    }
    if (session.result) {
      if (this.isDmAccepted(dm)) {
        return this.resolveAcceptedPresentation();
      }
      return overlayPresentationFromSerializationResult(session.result);
    }
    return PENDING_SERIALIZATION_OVERLAY;
  }

  drain() {
    while (this.inflight < this.maxConcurrent && this.pendingDms.length > 0) {
      const dm = this.pendingDms.shift();
      const session = this.sessions.get(dm);
      if (!session || session.phase !== 'pending') {
        continue;
      }
      const gate = this.canStartScan(session.dm_id);
      if (!gate.allowed) {
        if (gate.waitSlot) {
          session.phase = 'wait';
          this.onSessionUpdate(dm);
        } else if (gate.statusCode != null) {
          this.upsertSessionResult(dm, {
            ok: false,
            statusCode: gate.statusCode,
            fullMessage: gate.fullMessage,
          });
        }
        continue;
      }
      const gen = session.gen;
      session.phase = 'processing';
      this.inflight += 1;
      this.reserveSlot();
      this.processScan(session.dm_id)
        .then(result => {
          const current = this.sessions.get(dm);
          if (!current || current.gen !== gen) {
            return;
          }
          if (result?.ok) {
            this.markAccepted(dm);
          }
          this.upsertSessionResult(dm, result ?? { ok: false, statusCode: 5 });
        })
        .catch(() => {
          const current = this.sessions.get(dm);
          if (!current || current.gen !== gen) {
            return;
          }
          this.upsertSessionResult(dm, { ok: false, statusCode: 5 });
        })
        .finally(() => {
          this.releaseReservedSlot();
          this.inflight -= 1;
          this.drain();
        });
    }
  }
}
