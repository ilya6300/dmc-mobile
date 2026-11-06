jest.mock('../service/api/api.request', () => ({
  dmInfo: jest.fn(),
  getAggregationID: jest.fn(),
  getAggregateList: jest.fn(),
  getAllAggregates: jest.fn(),
}));

jest.mock('../service/state/async_state', () => ({
  aggr_60_80: false,
}));

jest.mock('../service/state/state', () => ({
  setParameters: jest.fn(),
}));

jest.mock('../service/state/state_debug', () => ({
  addRowDebugAction: jest.fn(),
}));

jest.mock('../service/state/state_aggregation', () => ({
  type_aggretion: 'new',
  agregationLoading: true,
  tasks: { product: { gtin: 'GTIN-X' } },
  structure_list_aggregation: [
    { level: 0, size: 2 },
    { level: 1, size: 2 },
  ],
  aggregationCollection: {
    task: 'task-a',
    size: 10,
    level: 0,
    group: [],
    currentDimension: true,
  },
  ignor_tasks: false,
  save_ignor_tasks: false,
  aggregation_counter: 0,
  setParameters: jest.fn(),
}));

import apiRequest from '../service/api/api.request';
import async_state from '../service/state/async_state';
import state from '../service/state/state';
import state_aggregation from '../service/state/state_aggregation';
import { aggregationArrayUnit } from './aggregationArrayMode';

describe('aggregationArrayUnit', () => {
  const baseCtx = () => ({
    onMarkAccepted: jest.fn(),
    addAcceptedCode: jest.fn().mockResolvedValue(undefined),
    onNeedAlienConfirm: jest.fn(),
    onNeedModal6080: jest.fn(),
  });

  beforeEach(() => {
    jest.clearAllMocks();
    state_aggregation.type_aggretion = 'new';
    state_aggregation.agregationLoading = true;
    state_aggregation.aggregation_counter = 0;
    state_aggregation.aggregationCollection.task = 'task-a';
    state_aggregation.aggregationCollection.group = [];
    state_aggregation.aggregationCollection.level = 0;
    state_aggregation.structure_list_aggregation = [
      { level: 0, size: 2 },
      { level: 1, size: 2 },
    ];
    state_aggregation.ignor_tasks = false;
    state_aggregation.save_ignor_tasks = false;
    async_state.aggr_60_80 = false;

    apiRequest.dmInfo.mockResolvedValue(null);
    apiRequest.getAggregationID.mockResolvedValue(null);
    apiRequest.getAggregateList.mockResolvedValue([{ x: 1 }]);
    apiRequest.getAllAggregates.mockResolvedValue([{ x: 1 }]);
  });

  it('returns duplicate error when dm already in group', async () => {
    state_aggregation.aggregationCollection.group = [
      { dm: 'DM-DUP', check: true },
    ];
    const r = await aggregationArrayUnit({ dm: 'DM-DUP', tail: '' }, baseCtx());
    expect(r.ok).toBe(false);
    expect(r.statusCode).toBe(16);
    expect(apiRequest.dmInfo).not.toHaveBeenCalled();
  });

  it('returns error for discarded code', async () => {
    apiRequest.dmInfo.mockResolvedValue({
      gtin: 'GTIN-X',
      status: 50,
      taskid: 'task-a',
      parent_id: null,
      aggregate: null,
    });
    const r = await aggregationArrayUnit({ dm: 'DM-1', tail: '' }, baseCtx());
    expect(r.ok).toBe(false);
    expect(r.statusCode).toBe(7);
  });

  it('calls addAcceptedCode on success', async () => {
    apiRequest.dmInfo.mockResolvedValue({
      gtin: 'GTIN-X',
      status: 30,
      taskid: 'task-a',
      parent_id: null,
      aggregate: null,
      dm: 'DM-OK',
      weight: 100,
    });
    const ctx = baseCtx();
    const r = await aggregationArrayUnit({ dm: 'DM-OK', tail: '' }, ctx);
    expect(r.ok).toBe(true);
    expect(ctx.addAcceptedCode).toHaveBeenCalledWith(
      'DM-OK',
      '',
      expect.objectContaining({ alienTask: false }),
    );
    expect(ctx.onMarkAccepted).toHaveBeenCalledWith('DM-OK');
  });

  it('opens modal 60/80 when aggr_60_80 and code status not 30/70', async () => {
    async_state.aggr_60_80 = true;
    state_aggregation.agregationLoading = false;
    apiRequest.dmInfo.mockResolvedValue({
      gtin: 'GTIN-X',
      status: 60,
      taskid: 'task-a',
      parent_id: null,
      aggregate: null,
      dm: 'DM-60',
    });
    const ctx = baseCtx();
    const r = await aggregationArrayUnit({ dm: 'DM-60', tail: '' }, ctx);
    expect(r.ok).toBe(false);
    expect(state.setParameters).toHaveBeenCalledWith('modal_60_80', true);
    expect(ctx.onNeedModal6080).toHaveBeenCalled();
  });

  it('alien task without save calls onNeedAlienConfirm', async () => {
    state_aggregation.ignor_tasks = true;
    state_aggregation.save_ignor_tasks = false;
    apiRequest.dmInfo.mockResolvedValue({
      gtin: 'GTIN-X',
      status: 30,
      taskid: 'other-task',
      parent_id: null,
      aggregate: null,
      dm: 'DM-ALIEN',
    });
    const ctx = baseCtx();
    const r = await aggregationArrayUnit({ dm: 'DM-ALIEN', tail: '' }, ctx);
    expect(r.ok).toBe(false);
    expect(ctx.onNeedAlienConfirm).toHaveBeenCalled();
    expect(ctx.addAcceptedCode).not.toHaveBeenCalled();
  });
});
