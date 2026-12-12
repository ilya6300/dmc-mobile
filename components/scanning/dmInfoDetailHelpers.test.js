jest.mock('../service/api/api.request', () => ({
  __esModule: true,
  default: {
    getGtin: jest.fn(),
    getTask: jest.fn(),
  },
}));

jest.mock('../service/state/state', () => ({
  __esModule: true,
  default: {},
}));

jest.mock('../service/state/state_status', () => ({
  __esModule: true,
  default: {
    status_dm_info: [
      { status: 30, info: 'Верифицирован (Сериализован)' },
      { status: 50, info: 'Отбракован' },
      { status: 70, info: 'Код агрегирован' },
    ],
  },
}));

jest.mock('../service/state/state_aggregation', () => ({
  __esModule: true,
  default: {
    all_product: { measure_unit: 'шт' },
  },
}));

import { buildAggregateBarcode } from './dmInfoDetailHelpers';
import state_aggregation from '../service/state/state_aggregation';
import { tasksGreen } from '../../style/var_style';

const GS = '\x1D';

describe('dmInfoDetailHelpers.buildAggregateBarcode', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    state_aggregation.all_product = { measure_unit: 'шт' };
  });

  it('должен корректно собирать карточку для агрегата 0-го уровня (включая EAN-128 unit_id с \\x1D)', () => {
    state_aggregation.all_product = { measure_unit: 'г' };
    const ean128UnitId = `0107665585002295215KIGU000000001${GS}93dGVz`;
    const aggregatInfo = {
      unit_id: ean128UnitId,
      status: 30,
      weight: 1500,
      parent_id: null,
      parent_item_no: null,
      parent_layer_no: null,
    };
    const dm_id = {
      dm: '0107665585002295215KIGU000000001',
      all_dm: ean128UnitId,
    };

    const barcode = buildAggregateBarcode(aggregatInfo, dm_id);

    expect(barcode.code).toBe(ean128UnitId);
    expect(barcode.status_dm).toBe('Верифицирован (Сериализован)');
    expect(barcode.status_dm_color).toBe(tasksGreen);
    expect(barcode.weight).toBe(1500);
    expect(barcode.unit).toBe('г');
    expect(barcode.aggregate).toBeNull();
  });

  it('должен заполнять все поля для вложенного агрегата (parent_id, parent_item_no, parent_layer_no)', () => {
    state_aggregation.all_product = { measure_unit: 'шт' };
    const aggregatInfo = {
      unit_id: '00460000000000000001',
      status: 70,
      weight: 2450,
      parent_id: '00460000000000000099',
      parent_item_no: 3,
      parent_layer_no: 2,
    };
    const dm_id = { dm: '00460000000000000001' };

    const barcode = buildAggregateBarcode(aggregatInfo, dm_id);

    expect(barcode.code).toBe('00460000000000000001');
    expect(barcode.status_dm).toBe('Код агрегирован');
    expect(barcode.status_dm_color).toBe(tasksGreen);
    expect(barcode.weight).toBe(2450);
    expect(barcode.unit).toBe('шт');
    expect(barcode.aggregate).toBe('00460000000000000099');
    expect(barcode.parent_item_no).toBe(3);
    expect(barcode.parent_layer_no).toBe(2);
  });

  it('не должен падать при aggregatInfo === null и должен брать code из dm_id.dm', () => {
    const dm_id = { dm: '00460000000000000001' };

    const barcode = buildAggregateBarcode(null, dm_id);

    expect(barcode.code).toBe('00460000000000000001');
    expect(barcode.aggregate).toBeNull();
    expect(barcode.weight).toBe(0);
    expect(barcode.status_dm).toBe('');
    expect(barcode.status_dm_color).toBe('');
  });

  it('не должен падать при aggregatInfo === undefined и должен брать code из dm_id.dm', () => {
    const dm_id = { dm: '00460000000000000002' };

    const barcode = buildAggregateBarcode(undefined, dm_id);

    expect(barcode.code).toBe('00460000000000000002');
    expect(barcode.aggregate).toBeNull();
    expect(barcode.weight).toBe(0);
    expect(barcode.status_dm).toBe('');
    expect(barcode.status_dm_color).toBe('');
  });
});
