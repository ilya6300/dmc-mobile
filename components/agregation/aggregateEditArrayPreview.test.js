import {
  AggregateEditArrayPreviewQueue,
  AGGREGATE_EDIT_PREVIEW_MAX_CONCURRENT,
  overlayAddLabelFromDmInfo,
} from './aggregateEditArrayPreview';
import apiRequest from '../service/api/api.request';
import { error, mastYellow, my_lite_grey, tasksGreen } from '../../style/var_style';

jest.mock('../service/api/api.request', () => ({
  __esModule: true,
  default: {
    dmInfo: jest.fn(),
    getAggregationID: jest.fn(),
  },
}));

describe('AggregateEditArrayPreviewQueue', () => {
  const flushPromises = () => new Promise(resolve => setImmediate(resolve));

  beforeEach(() => {
    apiRequest.dmInfo.mockReset();
    apiRequest.getAggregationID?.mockReset?.();
  });

  it('shows изъять for existing group member when mode_scan_unit', () => {
    const onSessionUpdate = jest.fn();
    const queue = new AggregateEditArrayPreviewQueue({
      fetchDmInfo: apiRequest.dmInfo,
      onSessionUpdate,
      modeScanUnit: true,
      matchGroupItem: () => ({ check: false, new: false }),
    });
    queue.touch({ dm: 'x' });
    expect(apiRequest.dmInfo).not.toHaveBeenCalled();
    expect(queue.overlayPresentationFor('x', '#fff')).toEqual({
      color: tasksGreen,
      label: 'изъять',
    });
  });

  it('shows проверить when not mode_scan_unit', () => {
    const queue = new AggregateEditArrayPreviewQueue({
      fetchDmInfo: apiRequest.dmInfo,
      onSessionUpdate: jest.fn(),
      modeScanUnit: false,
      matchGroupItem: () => ({ check: false, new: false }),
    });
    queue.touch({ dm: 'x' });
    expect(queue.overlayPresentationFor('x', '#fff')).toEqual({
      color: tasksGreen,
      label: 'проверить',
    });
  });

  it('shows already for new group member in patch mode', () => {
    const queue = new AggregateEditArrayPreviewQueue({
      fetchDmInfo: apiRequest.dmInfo,
      onSessionUpdate: jest.fn(),
      modeScanUnit: true,
      matchGroupItem: () => ({ check: true, new: true }),
    });
    queue.touch({ dm: 'x' });
    expect(queue.overlayPresentationFor('x', '#fff')).toEqual({
      color: error,
      label: 'уже',
    });
  });

  it('speedMode shows изъять for old member and уже for new', () => {
    const queue = new AggregateEditArrayPreviewQueue({
      fetchDmInfo: apiRequest.dmInfo,
      onSessionUpdate: jest.fn(),
      modeScanUnit: true,
      speedMode: true,
      matchGroupItem: dm =>
        dm === 'old'
          ? { check: true, new: false }
          : dm === 'fresh'
            ? { check: true, new: true }
            : undefined,
    });
    queue.touch({ dm: 'old' });
    expect(queue.overlayPresentationFor('old', '#fff').label).toBe('изъять');
    queue.touch({ dm: 'fresh' });
    expect(queue.overlayPresentationFor('fresh', '#fff')).toEqual({
      color: error,
      label: 'уже',
    });
  });

  it('fetches dmInfo for unknown dm and maps status', async () => {
    apiRequest.dmInfo.mockResolvedValue({
      dm: 'n1',
      status: 30,
      parent_id: null,
      aggregate: null,
    });
    const onSessionUpdate = jest.fn();
    const queue = new AggregateEditArrayPreviewQueue({
      fetchDmInfo: apiRequest.dmInfo,
      onSessionUpdate,
      modeScanUnit: true,
      matchGroupItem: () => undefined,
    });
    queue.touch({ dm: 'n1' });
    expect(queue.overlayPresentationFor('n1', '#fff')).toEqual({
      color: my_lite_grey,
      label: '…',
    });
    await flushPromises();
    expect(apiRequest.dmInfo).toHaveBeenCalledWith('n1');
    expect(queue.overlayPresentationFor('n1', '#fff')).toEqual({
      color: tasksGreen,
      label: 'добавить',
    });
  });

  it('shows добавить for status 30 without parent', async () => {
    apiRequest.dmInfo.mockResolvedValue({
      dm: 'free',
      status: 30,
      parent_id: null,
    });
    const queue = new AggregateEditArrayPreviewQueue({
      fetchDmInfo: apiRequest.dmInfo,
      onSessionUpdate: jest.fn(),
      modeScanUnit: true,
      matchGroupItem: () => undefined,
    });
    queue.touch({ dm: 'free' });
    await flushPromises();
    expect(queue.overlayPresentationFor('free', '#fff').label).toBe(
      'добавить',
    );
  });

  it('keeps status label when code already in another aggregate', async () => {
    apiRequest.dmInfo.mockResolvedValue({
      dm: 'busy',
      status: 30,
      parent_id: 'OTHER-AGG',
    });
    const queue = new AggregateEditArrayPreviewQueue({
      fetchDmInfo: apiRequest.dmInfo,
      onSessionUpdate: jest.fn(),
      modeScanUnit: true,
      matchGroupItem: () => undefined,
    });
    queue.touch({ dm: 'busy' });
    await flushPromises();
    expect(queue.overlayPresentationFor('busy', '#fff')).toEqual({
      color: tasksGreen,
      label: 'ст 30',
    });
  });

  it('shows добавить for 60/80 when aggr_60_80 enabled', async () => {
    apiRequest.dmInfo.mockResolvedValueOnce({
      dm: 's60',
      status: 60,
      parent_id: null,
    });
    apiRequest.dmInfo.mockResolvedValueOnce({
      dm: 's80',
      status: 80,
      parent_id: null,
    });
    const queue = new AggregateEditArrayPreviewQueue({
      fetchDmInfo: apiRequest.dmInfo,
      onSessionUpdate: jest.fn(),
      modeScanUnit: true,
      matchGroupItem: () => undefined,
      getAggr6080: () => true,
    });
    queue.touch({ dm: 's60' });
    queue.touch({ dm: 's80' });
    await flushPromises();
    expect(queue.overlayPresentationFor('s60', '#fff').label).toBe('добавить');
    expect(queue.overlayPresentationFor('s80', '#fff').label).toBe('добавить');
  });

  it('overlayAddLabelFromDmInfo without aggr_60_80 for 60', () => {
    expect(
      overlayAddLabelFromDmInfo({ status: 60, parent_id: null }, false),
    ).toBeNull();
    expect(
      overlayAddLabelFromDmInfo({ status: 60, parent_id: null }, true)?.label,
    ).toBe('добавить');
  });

  it('status 70 stays status label not добавить', async () => {
    apiRequest.dmInfo.mockResolvedValue({
      dm: 's70',
      status: 70,
      parent_id: null,
    });
    const queue = new AggregateEditArrayPreviewQueue({
      fetchDmInfo: apiRequest.dmInfo,
      onSessionUpdate: jest.fn(),
      modeScanUnit: true,
      matchGroupItem: () => undefined,
    });
    queue.touch({ dm: 's70' });
    await flushPromises();
    expect(queue.overlayPresentationFor('s70', '#fff').label).toBe('ст 70');
  });

  it('ignores late dmInfo after dropSession', async () => {
    let resolveFetch;
    apiRequest.dmInfo.mockImplementation(
      () =>
        new Promise(resolve => {
          resolveFetch = resolve;
        }),
    );
    const onSessionUpdate = jest.fn();
    const queue = new AggregateEditArrayPreviewQueue({
      fetchDmInfo: apiRequest.dmInfo,
      onSessionUpdate,
      modeScanUnit: true,
      matchGroupItem: () => undefined,
    });
    queue.touch({ dm: 'late' });
    queue.dropSession('late');
    resolveFetch({ dm: 'late', status: 30 });
    await flushPromises();
    expect(onSessionUpdate).not.toHaveBeenCalled();
  });

  it('limits concurrent dmInfo', async () => {
    let inflight = 0;
    let maxInflight = 0;
    apiRequest.dmInfo.mockImplementation(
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
    const queue = new AggregateEditArrayPreviewQueue({
      fetchDmInfo: apiRequest.dmInfo,
      onSessionUpdate: jest.fn(),
      maxConcurrent: AGGREGATE_EDIT_PREVIEW_MAX_CONCURRENT,
      modeScanUnit: true,
      matchGroupItem: () => undefined,
    });
    for (let i = 0; i < 6; i += 1) {
      queue.touch({ dm: `dm-${i}` });
    }
    await new Promise(r => setTimeout(r, 5));
    expect(maxInflight).toBeLessThanOrEqual(AGGREGATE_EDIT_PREVIEW_MAX_CONCURRENT);
    await new Promise(r => setTimeout(r, 200));
    expect(apiRequest.dmInfo).toHaveBeenCalledTimes(6);
  });

  it('nested scan overlay shows изъять via parent aggregate in group', async () => {
    apiRequest.dmInfo.mockResolvedValue({
      dm: 'nested-inner',
      status: 30,
      aggregate: 'direct-child',
    });
    const group = [{ dm: 'direct-child', check: false, new: false }];
    const queue = new AggregateEditArrayPreviewQueue({
      fetchDmInfo: apiRequest.dmInfo,
      fetchAggregate: apiRequest.getAggregationID,
      onSessionUpdate: jest.fn(),
      modeScanUnit: true,
      matchGroupItem: dm =>
        group.find(g => g.dm === dm),
      getWorkLevel: () => 1,
      getGroup: () => group,
      checkSsccOr: dm => dm,
    });
    queue.touch({ dm: 'nested-inner' });
    await flushPromises();
    expect(queue.overlayPresentationFor('nested-inner', '#fff')).toEqual({
      color: tasksGreen,
      label: 'изъять',
    });
  });

  it('falls back to fetchAggregate when dmInfo empty', async () => {
    apiRequest.dmInfo.mockResolvedValue({});
    apiRequest.getAggregationID.mockResolvedValue({
      unit_id: 'agg-x',
      level: 0,
      parent_id: 'direct-child',
      status: 30,
    });
    const group = [{ dm: 'direct-child', check: false, new: false }];
    const onSessionUpdate = jest.fn();
    const queue = new AggregateEditArrayPreviewQueue({
      fetchDmInfo: apiRequest.dmInfo,
      fetchAggregate: id => apiRequest.getAggregationID(id),
      onSessionUpdate,
      modeScanUnit: true,
      matchGroupItem: () => undefined,
      getWorkLevel: () => 2,
      getGroup: () => group,
      checkSsccOr: dm => dm,
    });
    queue.touch({ dm: 'agg-x' });
    await flushPromises();
    expect(apiRequest.getAggregationID).toHaveBeenCalledWith('agg-x');
    expect(queue.overlayPresentationFor('agg-x', '#fff').label).toBe('изъять');
  });

  it('switch from remote to group uses local label without fetch', async () => {
    apiRequest.dmInfo.mockResolvedValue({ dm: 'sw', status: 30 });
    let groupItem = undefined;
    const queue = new AggregateEditArrayPreviewQueue({
      fetchDmInfo: apiRequest.dmInfo,
      onSessionUpdate: jest.fn(),
      modeScanUnit: true,
      matchGroupItem: dm => (dm === 'sw' ? groupItem : undefined),
    });
    queue.touch({ dm: 'sw' });
    await flushPromises();
    expect(apiRequest.dmInfo).toHaveBeenCalledTimes(1);
    groupItem = { check: false, new: false };
    queue.setMatchGroupItem(dm => (dm === 'sw' ? groupItem : undefined));
    queue.touch({ dm: 'sw' });
    expect(queue.overlayPresentationFor('sw', '#fff').label).toBe('изъять');
  });
});
