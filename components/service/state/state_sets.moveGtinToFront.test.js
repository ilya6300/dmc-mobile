jest.mock('./state_debug', () => ({
  addRowDebugAction: jest.fn(),
}));

jest.mock('../api/api.request', () => ({}));

jest.mock('./audio_state', () => ({
  soundSeccess: jest.fn(),
}));

jest.mock('./state_aggregation', () => ({
  addDMGroup: jest.fn(),
  editDMGroup: jest.fn().mockResolvedValue(undefined),
  clearGroupAggregation: jest.fn(),
}));

jest.mock('./state', () => ({
  __esModule: true,
  default: {
    setParameters: jest.fn(),
    visibleMessageServer: jest.fn(),
  },
}));

jest.mock('./async_state', () => ({}));

jest.mock('../../../style/var_style', () => ({
  error: 'error',
}));

import state_sets from './state_sets';
import state_aggregation from './state_aggregation';
import audio_state from './audio_state';

const makeSetItem = (gtin, amount = 5) => ({
  gtin,
  amount,
  name: gtin,
  data: [],
  collected: false,
});

const seedSetCollection = setItems => {
  state_sets.setCollection = {
    gtin: '07665585002196',
    name: 'Набор тест',
    task: 1001,
    size: 10,
    counter: 0,
    set_dm: '',
    set: setItems,
  };
};

describe('state_sets — порядок set после добавления DM (TASK-010)', () => {
  beforeEach(() => {
    seedSetCollection([
      makeSetItem('04600000000001'),
      makeSetItem('04600000000002'),
      makeSetItem('04600000000003'),
    ]);
    jest.clearAllMocks();
  });

  describe('addCountSet', () => {
    it('должен перемещать позицию с отсканированным GTIN в начало массива set', () => {
      state_sets.addCountSet({
        gtin: '04600000000002',
        _dm: 'dm-second',
      });

      const order = state_sets.setCollection.set.map(s => s.gtin);
      expect(order).toEqual([
        '04600000000002',
        '04600000000001',
        '04600000000003',
      ]);
      expect(state_sets.setCollection.set[0].data).toEqual([{ dm: 'dm-second' }]);
      expect(audio_state.soundSeccess).toHaveBeenCalled();
      expect(state_aggregation.addDMGroup).toHaveBeenCalledWith({
        dm: 'dm-second',
        new: true,
        check: true,
      });
    });

    it('должен оставлять тот же GTIN первым при повторном добавлении', () => {
      state_sets.addCountSet({
        gtin: '04600000000003',
        _dm: 'dm-a',
      });
      state_sets.addCountSet({
        gtin: '04600000000003',
        _dm: 'dm-b',
      });

      expect(state_sets.setCollection.set[0].gtin).toBe('04600000000003');
      expect(state_sets.setCollection.set[0].data).toEqual([
        { dm: 'dm-a' },
        { dm: 'dm-b' },
      ]);
    });

    it('не должен менять порядок, если GTIN не найден в set', () => {
      const before = state_sets.setCollection.set.map(s => s.gtin);

      state_sets.addCountSet({
        gtin: '99999999999999',
        _dm: 'dm-unknown',
      });

      expect(state_sets.setCollection.set.map(s => s.gtin)).toEqual(before);
    });
  });

  describe('addCheakGroup', () => {
    it('должен перемещать совпавший по DM GTIN в начало массива set', async () => {
      await state_sets.addCheakGroup({
        dm: '010460000000000215abc',
      });

      expect(state_sets.setCollection.set[0].gtin).toBe('04600000000002');
      expect(state_sets.setCollection.set[0].data).toEqual([
        { dm: '010460000000000215abc' },
      ]);
      expect(state_aggregation.editDMGroup).toHaveBeenCalled();
    });
  });
});
