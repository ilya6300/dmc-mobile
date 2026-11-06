import { SerializationArrayScanQueue } from './serializationArrayScan';
import { error, tasksGreen } from '../../style/var_style';

describe('SerializationArrayScanQueue slot limits', () => {
  const flushPromises = () => new Promise(resolve => setImmediate(resolve));

  it('waits when level-0 aggregate is full', async () => {
    const processScan = jest.fn().mockResolvedValue({ ok: true });
    const groupLength = 2;
    const size0 = 2;
    const queue = new SerializationArrayScanQueue({
      processScan,
      onSessionUpdate: jest.fn(),
      canStartScan: () => {
        if (groupLength >= size0) {
          return { allowed: false, waitSlot: true };
        }
        return { allowed: true };
      },
    });
    queue.touch({ dm: 'blocked' });
    await flushPromises();
    expect(processScan).not.toHaveBeenCalled();
    expect(queue.overlayPresentationFor('blocked', '#fff').label).toBe(
      'ожидание',
    );
  });

  it('shows green for seed dm already accepted', () => {
    const queue = new SerializationArrayScanQueue({
      processScan: jest.fn(),
      canStartScan: () => ({ allowed: true }),
      onSessionUpdate: jest.fn(),
    });
    queue.setSeedDm('seed-dm');
    expect(queue.overlayPresentationFor('seed-dm', '#fff')).toEqual({
      color: tasksGreen,
      label: 'ок',
    });
  });

  it('green overlay when accepted despite stored error 11', () => {
    const queue = new SerializationArrayScanQueue({
      processScan: jest.fn(),
      canStartScan: () => ({ allowed: true }),
      onSessionUpdate: jest.fn(),
    });
    queue.upsertSessionResult('done-dm', {
      ok: false,
      statusCode: 11,
    });
    queue.markAccepted('done-dm');
    expect(queue.overlayPresentationFor('done-dm', '#fff')).toEqual({
      color: tasksGreen,
      label: 'ок',
    });
  });

  it('does not exceed reserved slots beyond group size', async () => {
    let groupLen = 0;
    const size0 = 2;
    const processScan = jest.fn(async () => {
      groupLen += 1;
      return { ok: true };
    });
    const queue = new SerializationArrayScanQueue({
      processScan,
      maxConcurrent: 2,
      onSessionUpdate: jest.fn(),
      canStartScan: () => {
        const used = groupLen + queue.reservedSlots;
        if (used >= size0) {
          return { allowed: false, waitSlot: true };
        }
        return { allowed: true };
      },
    });
    queue.touch({ dm: 'a' });
    queue.touch({ dm: 'b' });
    queue.touch({ dm: 'c' });
    await flushPromises();
    await flushPromises();
    expect(processScan.mock.calls.length).toBeLessThanOrEqual(2);
    expect(queue.overlayPresentationFor('c', '#fff').label).toBe('ожидание');
  });
});
