const GS = '\x1D';

jest.mock('mobx', () => ({
  makeAutoObservable: jest.fn(),
}));
jest.mock('../api/api.request', () => ({
  dmInfo: jest.fn(),
  getAggregationID: jest.fn(),
  upDateAggregationID: jest.fn(),
  getAggregateLevel: jest.fn(),
  getAggregateList: jest.fn(),
  getAllAggregates: jest.fn(),
}));
jest.mock('../../agregation/check.dm', () => ({}));
jest.mock('./async_state', () => ({
  mode_scan_unit: false,
  control_print_aggregation: false,
}));
jest.mock('./state', () => ({
  reg_x_tail: /$^/,
}));
jest.mock('./state_debug', () => ({
  addRowDebugAction: jest.fn(),
}));
jest.mock('./state_printing', () => ({
  setParameters: jest.fn(),
}));
jest.mock('./state_scan_code', () => ({
  checkSsccOr: jest.fn(),
}));
jest.mock('./state_sets', () => ({
  type_sets: '',
  removeDM: jest.fn(),
}));
jest.mock('./state_status', () => ({}));
jest.mock('./state_task', () => ({}));
jest.mock('./state_variable', () => ({}));
jest.mock('../../agregation/aggregationBuild.utils', () => ({
  isParallelBuildForNew: jest.fn(() => false),
  isParallelBuildActive: jest.fn(() => false),
}));
jest.mock('../../../style/var_style', () => ({
  error: 'red',
  tasksGreen: 'green',
}));

import apiRequest from '../api/api.request';
import stateAggregation from './state_aggregation';

describe('state_aggregation: вес в граммах', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    stateAggregation.aggregationCollection.level = 0;
    stateAggregation.aggregationCollection.group = [];
    stateAggregation.aggregationCollection.groupParent = [];
    stateAggregation.aggregation_counter = 0;
    stateAggregation.aggregation_counter_parent = 0;
    stateAggregation.weight = 0;
    stateAggregation.weight_parent = 0;
    stateAggregation.type_aggretion = 'new';
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  it('при добавлении предпочитает вес из tail и пересчитывает сумму', async () => {
    await stateAggregation.addDMGroup(
      { dm: 'DM-1', check: true, weight: 999 },
      `${GS}3104001230${GS}93ABCD`,
    );
    await stateAggregation.addDMGroup(
      { dm: 'DM-2', check: true, weight: 77 },
      `${GS}93EFGH`,
    );

    expect(stateAggregation.aggregationCollection.group).toEqual([
      { dm: 'DM-1', check: true, weight: 123 },
      { dm: 'DM-2', check: true, weight: 77 },
    ]);
    expect(stateAggregation.weight).toBe(200);
  });

  it('createListAgrehate не подменяет неизвестный resLevel weight нулём', async () => {
    apiRequest.getAggregateLevel.mockResolvedValue({
      dm: 'DM-UNKNOWN-WEIGHT',
      status: 20,
      taskid: 14,
      aggregate: null,
      weight: null,
      dm_91: null,
      dm_92: null,
      dm_93: null,
    });
    const addDMGroup = jest
      .spyOn(stateAggregation, 'addDMGroup')
      .mockResolvedValue(true);
    jest.spyOn(stateAggregation, 'getInfoThisAggregate').mockResolvedValue([]);

    await stateAggregation.createListAgrehate('DM-UNKNOWN-WEIGHT');

    expect(addDMGroup).toHaveBeenCalledWith(
      {
        dm: 'DM-UNKNOWN-WEIGHT',
        check: true,
        status: 20,
      },
      undefined,
    );
    expect(addDMGroup.mock.calls[0][0]).not.toHaveProperty('weight');

  });

  it('восстанавливает level0 integer weights и пересчитывает сумму без invalid значений', async () => {
    apiRequest.getAggregateLevel.mockResolvedValue({
      status: 30,
      taskid: 14,
      unit_id: 'PARENT',
      level: 0,
      dm_91: null,
      dm_92: null,
      dm_93: null,
    });
    apiRequest.getAggregateList.mockResolvedValue([
      { dm: 'DM-100', gtin: 'GTIN', status: 30, weight: 100 },
      { dm: 'DM-ZERO', gtin: 'GTIN', status: 30, weight: 0 },
      { dm: 'DM-NULL', gtin: 'GTIN', status: 30, weight: null },
      { dm: 'DM-FRACTION', gtin: 'GTIN', status: 30, weight: 1.5 },
      { dm: 'DM-NEGATIVE', gtin: 'GTIN', status: 30, weight: -1 },
      { dm: 'DM-TEXT', gtin: 'GTIN', status: 30, weight: 'bad' },
    ]);
    jest.spyOn(stateAggregation, 'getInfoThisAggregate').mockResolvedValue([]);
    stateAggregation.type_aggretion = 'patch';

    await stateAggregation.createListAgrehate('PARENT');

    expect(stateAggregation.aggregationCollection.group).toEqual([
      { dm: 'DM-100', check: false, new: false, status: 30, weight: 100 },
      { dm: 'DM-ZERO', check: false, new: false, status: 30, weight: 0 },
      { dm: 'DM-NULL', check: false, new: false, status: 30 },
      { dm: 'DM-FRACTION', check: false, new: false, status: 30 },
      { dm: 'DM-NEGATIVE', check: false, new: false, status: 30 },
      { dm: 'DM-TEXT', check: false, new: false, status: 30 },
    ]);
    expect(stateAggregation.weight).toBe(100);
    for (const item of stateAggregation.aggregationCollection.group.slice(2)) {
      expect(item).not.toHaveProperty('weight');
    }
  });

  it('не добавляет элемент с невалидным поддерживаемым AI', async () => {
    const result = await stateAggregation.addDMGroup(
      { dm: 'DM-1', check: true, weight: 999 },
      `${GS}3105000001`,
    );

    expect(result).toBe(false);
    expect(stateAggregation.aggregationCollection.group).toEqual([]);
    expect(stateAggregation.weight).toBe(0);
  });

  it('при удалении пересчитывает сумму без NaN и игнорирует неизвестный вес', async () => {
    stateAggregation.aggregationCollection.group = [
      { dm: 'DM-1', weight: 123 },
      { dm: 'DM-2', weight: 'bad' },
      { dm: 'DM-3', weight: 77 },
    ];

    await stateAggregation.removeDMGroup('DM-1');

    expect(stateAggregation.aggregationCollection.group).toEqual([
      { dm: 'DM-2', weight: 'bad' },
      { dm: 'DM-3', weight: 77 },
    ]);
    expect(stateAggregation.weight).toBe(77);
    expect(Number.isNaN(stateAggregation.weight)).toBe(false);
  });

  it('при добавлении родителя суммирует только integer weights', () => {
    stateAggregation.addDMGroupParent('PARENT-1', 0, 123);
    stateAggregation.addDMGroupParent('PARENT-2', 0, 'bad');

    expect(stateAggregation.weight_parent).toBe(123);
    expect(stateAggregation.aggregationCollection.groupParent).toEqual([
      { dm: 'PARENT-1', weight: 123 },
      { dm: 'PARENT-2', weight: null },
    ]);
  });

  it('обновляет цепочку родителей, используя backend weight элемента', async () => {
    apiRequest.dmInfo.mockResolvedValue({ weight: 123 });
    apiRequest.getAggregationID
      .mockResolvedValueOnce({ unit_id: 'PARENT-1', weight: 1000 })
      .mockResolvedValueOnce({
        unit_id: 'PARENT-1',
        weight: 1123,
        parent_id: 'PARENT-2',
      })
      .mockResolvedValueOnce({ unit_id: 'PARENT-2', weight: 2000 })
      .mockResolvedValueOnce({
        unit_id: 'PARENT-2',
        weight: 2123,
        parent_id: null,
      });
    apiRequest.upDateAggregationID.mockResolvedValue(true);

    await stateAggregation.updateWeightAggr('DM-1', 'PARENT-1', true);

    expect(apiRequest.upDateAggregationID).toHaveBeenNthCalledWith(
      1,
      'PARENT-1',
      { weight: 1123 },
    );
    expect(apiRequest.upDateAggregationID).toHaveBeenNthCalledWith(
      2,
      'PARENT-2',
      { weight: 2123 },
    );
  });

  it('использует полный dm_tail как parser fallback для delta', async () => {
    apiRequest.dmInfo.mockResolvedValue({
      dm: 'DM-1',
      dm_tail: `93ABCD${GS}3105001200`,
      weight: null,
    });
    apiRequest.getAggregationID
      .mockResolvedValueOnce({ unit_id: 'PARENT-1', weight: 1000 })
      .mockResolvedValueOnce({
        unit_id: 'PARENT-1',
        weight: 1012,
        parent_id: null,
      });
    apiRequest.upDateAggregationID.mockResolvedValue(true);

    await stateAggregation.updateWeightAggr('DM-1', 'PARENT-1', true);

    expect(apiRequest.upDateAggregationID).toHaveBeenCalledWith('PARENT-1', {
      weight: 1012,
    });
  });

  it.each([
    [{ weight: 'bad' }, { unit_id: 'PARENT-1', weight: 1000 }],
    [{ weight: 123 }, { unit_id: 'PARENT-1', weight: 'bad' }],
  ])(
    'не PATCH-ит родителя при неизвестном delta или нечисловом весе родителя',
    async (dmInfo, parent) => {
      apiRequest.dmInfo.mockResolvedValue(dmInfo);
      apiRequest.getAggregationID.mockResolvedValue(parent);

      await stateAggregation.updateWeightAggr('DM-1', 'PARENT-1', true);

      expect(apiRequest.upDateAggregationID).not.toHaveBeenCalled();
    },
  );

  it('applyWeightDeltaToChainSnapshot пишет вес от снимка, а не от уже изменённого сервера', async () => {
    const chain = [
      { unit_id: 'PARENT-1', weight: 1000 },
      { unit_id: 'PARENT-2', weight: 2000 },
    ];
    apiRequest.upDateAggregationID.mockResolvedValue(true);

    await stateAggregation.applyWeightDeltaToChainSnapshot(chain, 123);

    expect(apiRequest.upDateAggregationID).toHaveBeenNthCalledWith(
      1,
      'PARENT-1',
      { weight: 1123 },
    );
    expect(apiRequest.upDateAggregationID).toHaveBeenNthCalledWith(
      2,
      'PARENT-2',
      { weight: 2123 },
    );
  });

  it('finishCompositionWeightReconciliation применяет чистую дельту по снимку цепочки', async () => {
    apiRequest.dmInfo.mockResolvedValue({ weight: 100 });
    apiRequest.getAggregationID
      .mockResolvedValueOnce({ unit_id: 'AGG', weight: 500, parent_id: null })
      .mockResolvedValueOnce({ unit_id: 'AGG', weight: 500, parent_id: null });
    apiRequest.upDateAggregationID.mockResolvedValue(true);
    stateAggregation.aggregationCollection.aggr_gtin = 'AGG';

    const reconciliation =
      await stateAggregation.beginCompositionWeightReconciliation(
        [{ dm: 'DM-NEW' }],
        [],
      );

    expect(reconciliation).toEqual({
      delta: 100,
      hasKnown: true,
      snapshot: [{ unit_id: 'AGG', weight: 500 }],
    });

    await stateAggregation.finishCompositionWeightReconciliation(reconciliation);

    expect(apiRequest.upDateAggregationID).toHaveBeenCalledWith('AGG', {
      weight: 600,
    });
  });

  it('beginCompositionWeightReconciliation считает net delta добавления и изъятия', async () => {
    apiRequest.dmInfo
      .mockResolvedValueOnce({ weight: 100 })
      .mockResolvedValueOnce({ weight: 40 });
    apiRequest.getAggregationID.mockResolvedValue({
      unit_id: 'AGG',
      weight: 500,
      parent_id: null,
    });
    stateAggregation.aggregationCollection.aggr_gtin = 'AGG';

    const reconciliation =
      await stateAggregation.beginCompositionWeightReconciliation(
        [{ dm: 'DM-ADD' }],
        [{ dm: 'DM-DROP' }],
      );

    expect(reconciliation.delta).toBe(60);
    expect(reconciliation.hasKnown).toBe(true);
    expect(reconciliation.snapshot).toEqual([{ unit_id: 'AGG', weight: 500 }]);
  });
});
