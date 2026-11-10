import {
  ARRAY_PREVIEW_MAX_CONCURRENT,
  DmInfoArrayPreviewQueue,
} from './dmInfoArrayPreview';
import { error, mastBlue, mastYellow, my_lite_grey, tasksGreen } from '../../style/var_style';

describe('DmInfoArrayPreviewQueue', () => {
  const flushPromises = () => new Promise(resolve => setImmediate(resolve));

  it('dedupes preview fetch for same dm while session active', async () => {
    const fetchDmInfo = jest.fn().mockResolvedValue({ dm: 'd1', status: 30 });
    const onSessionUpdate = jest.fn();
    const queue = new DmInfoArrayPreviewQueue({ fetchDmInfo, onSessionUpdate });
    queue.touch({ dm: 'd1' });
    queue.touch({ dm: 'd1' });
    await flushPromises();
    expect(fetchDmInfo).toHaveBeenCalledTimes(1);
    expect(queue.getPreviewStatus('d1')).toBe('resolved');
    expect(queue.overlayPresentationFor('d1', '#fff')).toEqual({
      color: tasksGreen,
      label: 'ст 30',
    });
  });

  it('shows pending presentation before response', () => {
    const queue = new DmInfoArrayPreviewQueue({
      fetchDmInfo: jest.fn().mockResolvedValue({}),
      onSessionUpdate: jest.fn(),
    });
    queue.touch({ dm: 'wait' });
    expect(queue.overlayPresentationFor('wait', '#fff')).toEqual({
      color: my_lite_grey,
      label: '…',
    });
  });

  it('re-fetches after dropSession', async () => {
    const fetchDmInfo = jest.fn().mockResolvedValue({ dm: 'd1', status: 30 });
    const queue = new DmInfoArrayPreviewQueue({
      fetchDmInfo,
      onSessionUpdate: jest.fn(),
    });
    queue.touch({ dm: 'd1' });
    await flushPromises();
    queue.dropSession('d1');
    queue.touch({ dm: 'd1' });
    await flushPromises();
    expect(fetchDmInfo).toHaveBeenCalledTimes(2);
  });

  it('limits concurrent dmInfo to three', async () => {
    let inflight = 0;
    let maxInflight = 0;
    const fetchDmInfo = jest.fn().mockImplementation(
      () =>
        new Promise(resolve => {
          inflight += 1;
          maxInflight = Math.max(maxInflight, inflight);
          setTimeout(() => {
            inflight -= 1;
            resolve({ dm: 'x', status: 30 });
          }, 20);
        }),
    );
    const queue = new DmInfoArrayPreviewQueue({
      fetchDmInfo,
      onSessionUpdate: jest.fn(),
      maxConcurrent: ARRAY_PREVIEW_MAX_CONCURRENT,
    });
    for (let i = 0; i < 6; i += 1) {
      queue.touch({ dm: `dm-${i}` });
    }
    await new Promise(r => setTimeout(r, 5));
    expect(maxInflight).toBeLessThanOrEqual(3);
    await new Promise(r => setTimeout(r, 200));
    expect(fetchDmInfo).toHaveBeenCalledTimes(6);
  });

  it('ignores late response after dropSession', async () => {
    let resolveFetch;
    const fetchDmInfo = jest.fn(
      () =>
        new Promise(resolve => {
          resolveFetch = resolve;
        }),
    );
    const onSessionUpdate = jest.fn();
    const queue = new DmInfoArrayPreviewQueue({ fetchDmInfo, onSessionUpdate });
    queue.touch({ dm: 'late' });
    queue.dropSession('late');
    resolveFetch({ dm: 'late', status: 30 });
    await flushPromises();
    expect(onSessionUpdate).not.toHaveBeenCalled();
    expect(queue.getPreviewStatus('late')).toBe('pending');
  });

  it('maps missing dm to Нет', async () => {
    const fetchDmInfo = jest.fn().mockResolvedValue({});
    const queue = new DmInfoArrayPreviewQueue({
      fetchDmInfo,
      onSessionUpdate: jest.fn(),
    });
    queue.touch({ dm: 'missing' });
    await flushPromises();
    expect(queue.overlayPresentationFor('missing', '#fff')).toEqual({
      color: error,
      label: 'Нет',
    });
  });

  it('does not call fetchAggregate when unit dm exists', async () => {
    const fetchDmInfo = jest.fn().mockResolvedValue({ dm: 'u1', status: 30 });
    const fetchAggregate = jest.fn();
    const queue = new DmInfoArrayPreviewQueue({
      fetchDmInfo,
      fetchAggregate,
      onSessionUpdate: jest.fn(),
    });
    queue.touch({ dm: 'u1' });
    await flushPromises();
    expect(fetchAggregate).not.toHaveBeenCalled();
  });

  it('resolves aggregate status when dmInfo is empty', async () => {
    const fetchDmInfo = jest.fn().mockResolvedValue({});
    const fetchAggregate = jest
      .fn()
      .mockResolvedValue({ unit_id: 'aggr1', status: 30 });
    const queue = new DmInfoArrayPreviewQueue({
      fetchDmInfo,
      fetchAggregate,
      onSessionUpdate: jest.fn(),
    });
    queue.touch({ dm: 'aggr1' });
    await flushPromises();
    expect(fetchAggregate).toHaveBeenCalledWith('aggr1');
    expect(queue.overlayPresentationFor('aggr1', '#fff')).toEqual({
      color: tasksGreen,
      label: 'ст 30',
    });
  });

  it('maps missing unit and aggregate to Нет', async () => {
    const fetchDmInfo = jest.fn().mockResolvedValue({});
    const fetchAggregate = jest.fn().mockResolvedValue(undefined);
    const queue = new DmInfoArrayPreviewQueue({
      fetchDmInfo,
      fetchAggregate,
      onSessionUpdate: jest.fn(),
    });
    queue.touch({ dm: 'ghost' });
    await flushPromises();
    expect(queue.overlayPresentationFor('ghost', '#fff')).toEqual({
      color: error,
      label: 'Нет',
    });
  });

  it('uses accent blue for status 60+', async () => {
    const fetchDmInfo = jest.fn().mockResolvedValue({ dm: 'x', status: 70 });
    const queue = new DmInfoArrayPreviewQueue({
      fetchDmInfo,
      onSessionUpdate: jest.fn(),
      accentBlue: mastBlue,
    });
    queue.touch({ dm: 'x' });
    await flushPromises();
    expect(queue.overlayPresentationFor('x', '#fff').color).toBe(mastBlue);
  });

  it('maps status 10 to yellow', async () => {
    const fetchDmInfo = jest.fn().mockResolvedValue({ dm: 'x', status: 10 });
    const queue = new DmInfoArrayPreviewQueue({
      fetchDmInfo,
      onSessionUpdate: jest.fn(),
    });
    queue.touch({ dm: 'x' });
    await flushPromises();
    expect(queue.overlayPresentationFor('x', '#fff')).toEqual({
      color: mastYellow,
      label: 'ст 10',
    });
  });
});
