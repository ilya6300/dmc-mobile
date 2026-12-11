// state_variable.test.js
import stateVariable from './state_variable';
import state_aggregation from './state_aggregation';
import apiRequest from '../api/api.request';
import routing from '../routing/routing';
import state from './state';

const templateTest = `CLS
DIRECTION 1,0
SIZE 100 mm, 400 mm
GAP 3 mm, 0 mm
REFERENCE 0, 0
CODEPAGE UTF-8
TEXT 24,15,"ARIALB00.TTF",0,12,12,"{barcode}"
TEXT 21,77,"ARIALB00.TTF",0,12,12,"{mandate}"
TEXT 18,139,"ARIALB00.TTF",0,12,12,"{smandate}"
TEXT 18,328,"ARIALB00.TTF",0,12,12,"{serial}"
TEXT 18,266,"ARIALB00.TTF",0,12,12,"{slifetime}"
TEXT 15,446,"ARIALB00.TTF",0,12,12,"{batch}"
TEXT 18,387,"ARIALB00.TTF",0,12,12,"{shift}"
TEXT 18,201,"ARIALB00.TTF",0,12,12,"{lifetime}"
TEXT 15,818,"ARIALB00.TTF",0,12,12,"{weight_g}"
TEXT 18,718,"ARIALB00.TTF",0,12,12,"{additional_text}"
TEXT 15,567,"ARIALB00.TTF",0,12,12,"{factory}"
TEXT 15,505,"ARIALB00.TTF",0,12,12,"{boil}"
TEXT 18,768,"ARIALB00.TTF",0,12,12,"{weight}"
TEXT 15,617,"ARIALB00.TTF",0,12,12,"{gtin}"
TEXT 15,667,"ARIALB00.TTF",0,12,12,"{product}"
TEXT 18,868,"ARIALB00.TTF",0,12,12,"{package_size}"
TEXT 18,927,"ARIALB00.TTF",0,12,12,"{package_size_units}"
TEXT 18,1090,"ARIALB00.TTF",0,12,12,"{weight_3103}"
TEXT 18,1155,"ARIALB00.TTF",0,12,12,"{expdate_17}"
TEXT 15,977,"ARIALB00.TTF",0,12,12,"{ean13}"
TEXT 15,977,"ARIALB00.TTF",0,12,12,"{ean13_2}"
TEXT 15,977,"ARIALB00.TTF",0,12,12,"{ean13_3}"
TEXT 15,1039,"ARIALB00.TTF",0,12,12,"{mandate_11}"
TEXT 18,1214,"ARIALB00.TTF",0,12,12,"{ean13barcode}"
TEXT 15,1273,"ARIALB00.TTF",0,12,12,"{counter}"
TEXT 15,1335,"ARIALB00.TTF",0,12,12,"{count}"
TEXT 15,1385,"ARIALB00.TTF",0,12,12,"{barcode}"
TEXT 15,1435,"ARIALB00.TTF",0,12,12,"{sizing_s}"
TEXT 21,1485,"ARIALB00.TTF",0,12,12,"{sizing_l}"
TEXT 18,1535,"ARIALB00.TTF",0,12,12,"{pack_name}"
TEXT 18,1586,"ARIALB00.TTF",0,12,12,"{barcode}"
TEXT 21,1636,"ARIALB00.TTF",0,12,12,"{cell}"
TEXT 18,1686,"ARIALB00.TTF",0,12,12,"{brutto_weight_g}"
TEXT 15,1736,"ARIALB00.TTF",0,12,12,"{ai21}"
TEXT 15,1786,"ARIALB00.TTF",0,12,12,"{boil_10}"
TEXT 15,1837,"ARIALB00.TTF",0,12,12,"{pack_gtin}"
TEXT 15,1887,"ARIALB00.TTF",0,12,12,"{batch_10}"
TEXT 15,1937,"ARIALB00.TTF",0,12,12,"{weight_04}"
TEXT 15,1987,"ARIALB00.TTF",0,12,12,"{weight_05}"
TEXT 12,2037,"ARIALB00.TTF",0,12,12,"{mandate_month_name_yyyy}"
TEXT 12,2088,"ARIALB00.TTF",0,12,12,"{expdate_month_name_yyyy}"
TEXT 15,2141,"ARIALB00.TTF",0,12,12,"{mandate_dot_mmdd}"
TEXT 21,2191,"ARIALB00.TTF",0,12,12,"{smandate_mmddyy}"
TEXT 15,2241,"ARIALB00.TTF",0,12,12,"{mandate_mmdd}"
TEXT 15,2291,"ARIALB00.TTF",0,12,12,"{mandate_mm_dot_yyyy}"
TEXT 15,2342,"ARIALB00.TTF",0,12,12,"{expdate_mm_dot_yyyy}"
TEXT 15,2398,"ARIALB00.TTF",0,12,12,"{expdate_yyyymm}"
TEXT 15,2457,"ARIALB00.TTF",0,12,12,"{slifetime_mmddyy}"
TEXT 21,2507,"ARIALB00.TTF",0,12,12,"{taskid}"
TEXT 12,2575,"ARIALB00.TTF",0,12,12,"{sscc}"
PRINT 1
CLS`;

// Моки внешних модулей
jest.mock('../api/api.request', () => ({
  getAggregationID: jest.fn(),
  getFactoryID: jest.fn(),
  dmInfo: jest.fn(),
}));

jest.mock('./state_aggregation', () => ({
  aggregationCollection: {
    gtin: '07665585002196',
    amount: 360,
    line: -2,
    mandate: '2026-07-08',
    taskdate: '2026-07-08',
    product_name: 'тестовая Минеральная водица',
    lifetime: 2,
    expiration_date: '2028-07-07',
    lifetime_unit: 'YEARS',
    assortment_number: '987654321',
    shift_number: 0,
    stock_number: '',
    boiler_number: '',
    factory: null,
    product: 'Вода \nЛиния 1\nЛиния 2',
    additional_text: 'Здесь доп. текст для печати из карточки товара',
    ean13barcode: '7665585002196',
    dimensions: [
      {
        level: 0,
        name: 'Упаковка',
        size: 6,
        template: {
          id: null,
          name: '',
          template: '',
        },
        verified: 20,
        defects: 2,
        gtin: '07665585002295',
      },
      {
        level: 1,
        name: 'Мини палет',
        size: 4,
        template: {
          id: null,
          name: '',
          template: '',
        },
        verified: 14,
        defects: 4,
        gtin: '',
      },
      {
        level: 2,
        name: 'Газель',
        size: 48,
        template: {
          id: null,
          name: '',
          template: '',
        },
        verified: 8,
        defects: 0,
        gtin: '',
      },
    ],
    type_product: 'UNIT',
    beer_volume_ml: 1000,
    // weight:
    complete_size_aggregat: {
      printed: 15,
      verified: 14,
      verified_in_measure_units: 0,
      applied: 0,
      introduced: 0,
      reserved: 1,
      defects: 4,
      exported: 0,
      amount: 24,
      scanner_verified: 0,
      scanner_defects: 0,
      min_emission_date: '2026-07-08T14:27:19',
    },
    marking_system: 'CZ',
    crpt_inn: '7604355810',
    currentDimension: {
      level: 0,
      name: 'Упаковка',
      size: 6,
      template: {
        id: null,
        name: '',
        template: '',
      },
      verified: 20,
      defects: 2,
      gtin: '07665585002295',
    },
    error_state: false,
    line_name: 'Тестовая линия',
    printing_date: {
      template_str: {
        template: templateTest,
        variable: {},
      },
      setting_printer: {
        host: '10.76.10.146',
        port: 9102,
        type_printer: 'tspl',
        number_labels: 1,
        printer_resolution: 300,
      },
    },
  },
  type_aggretion: 'new',
  weight: 800,
  all_product: {
    assortment_number: '987654321',
  },
  reg_x_sscc18: /^\d{18}$/,
  reg_x_sscc20: /^\d{20}$/,
  structure_list_aggregation: [{ size: 12, verified: 1 }],
  // ... остальные поля
}));

jest.mock('./state_debug', () => ({
  addRowDebugAction: jest.fn(),
}));

jest.mock('./state_sets', () => ({
  type_sets: '',
}));

jest.mock('./state_scan_code', () => ({
  this_lvl: false,
  scan_dm: '',
}));

jest.mock('./state', () => ({
  version_server: 10470000,
  checkVersionServer: jest.fn(() => true),
  list_months: [
    'январь',
    'февраль',
    'март',
    'апрель',
    'май',
    'июнь',
    'июль',
    'август',
    'сентябрь',
    'октябрь',
    'ноябрь',
    'декабрь',
  ],
  visibleMessageServer: jest.fn(),
}));

jest.mock('../routing/routing', () => ({
  pages: [{ path: 'attachments', active: false }],
}));

jest.mock('./async_state', () => ({
  package_weight: 20, // Мокаем вес паллеты
}));

describe('stateVariable', () => {
  beforeEach(() => {
    // Сброс моков перед каждым тестом
    jest.clearAllMocks();
    // Очистка переменных шаблона
    state_aggregation.aggregationCollection.printing_date.template_str.variable =
      {};
    // Сбрасываем флаг репринта
    state_aggregation.reprint = false;
    state_aggregation.type_aggretion = 'new';
    state_aggregation.weight = 800;
    state_aggregation.aggregationCollection.level = 0;
    state_aggregation.aggregationCollection.group = [];
    state_aggregation.aggregationCollection.groupParent = [];
    state_aggregation.aggregationCollection.dimensions[0].package_weight = 200;
    state.version_server = 10470000;
    routing.pages = [{ path: 'attachments', active: false }];
    // checkLifeVariable

  });

  describe('весовые переменные печати', () => {
    it('сохраняет контракты weight, weight_g и weight_3103 для 800 граммов', async () => {
      await expect(stateVariable.getWeight(0, 'AGGR')).resolves.toBe(0.8);
      await expect(stateVariable.getWeightGramm(0, 'AGGR')).resolves.toBe(800);
      await expect(
        stateVariable.getWeightLiderZero(6, 0, 'AGGR'),
      ).resolves.toBe('000800');
    });

    it('сохраняет целые граммы 15830 без ошибки float при kg и weight_3103', async () => {
      state_aggregation.weight = 15830;
      state_aggregation.aggregationCollection.printing_date.template_str.template =
        '{weight_g}{weight_3103}';

      await expect(stateVariable.getWeightGramm(0, 'AGGR')).resolves.toBe(15830);
      await expect(stateVariable.getWeight(0, 'AGGR')).resolves.toBe(15.83);

      const result = await stateVariable.writeVariable(0, 'AGGR');

      expect(result).toBe(true);
      expect(
        state_aggregation.aggregationCollection.printing_date.template_str
          .variable.weight_g,
      ).toBe(15830);
      expect(
        state_aggregation.aggregationCollection.printing_date.template_str
          .variable.weight_3103,
      ).toBe('015830');
    });

    it('сохраняет форматы weight_04 и weight_05', async () => {
      await expect(
        stateVariable.getWeightLiderZero(4, 0, 'AGGR'),
      ).resolves.toBe('0800');
      await expect(
        stateVariable.getWeightLiderZero(5, 0, 'AGGR'),
      ).resolves.toBe('00800');
    });

    it.each([-1, 1.5, 'bad'])(
      'writeVariable возвращает false и не печатает 000000 для invalid weight %s',
      async invalidWeight => {
        state_aggregation.weight = invalidWeight;
        state_aggregation.aggregationCollection.printing_date.template_str.template =
          '{weight_3103}';

        const result = await stateVariable.writeVariable(0, 'AGGR');

        expect(result).toBe(false);
        expect(
          state_aggregation.aggregationCollection.printing_date.template_str
            .variable.weight_3103,
        ).not.toBe('000000');
      },
    );

    it('writeVariable сохраняет 000000 для валидного нулевого веса', async () => {
      state_aggregation.weight = 0;
      state_aggregation.aggregationCollection.printing_date.template_str.template =
        '{weight_3103}';

      const result = await stateVariable.writeVariable(0, 'AGGR');

      expect(result).toBe(true);
      expect(
        state_aggregation.aggregationCollection.printing_date.template_str
          .variable.weight_3103,
      ).toBe('000000');
    });

    it('отклоняет weight_3103 свыше N6 без усечения', async () => {
      state_aggregation.weight = 1000000;

      await expect(
        stateVariable.getWeightLiderZero(6, 0, 'AGGR'),
      ).rejects.toThrow('превышает 999999');
    });

    it('сохраняет расчёт brutto в граммах', async () => {
      await expect(stateVariable.getBruttoWeightGramm('AGGR')).resolves.toBe(
        1000,
      );
    });

    it('сохраняет генерацию EAN с весом в граммах', async () => {
      await expect(
        stateVariable.generatorEAN13('22', 5, 5, 0, 'AGGR'),
      ).resolves.toBe('2254321008001');
    });

    it('при reprint получает вес агрегата из API', async () => {
      state_aggregation.reprint = true;
      state_aggregation.type_aggretion = 'patch';
      state_aggregation.weight = 0;
      routing.pages = [{ path: 'aggregation', active: true }];
      apiRequest.getAggregationID.mockResolvedValue({ weight: 1500 });

      await expect(stateVariable.getWeight(0, 'AGGR')).resolves.toBe(1.5);
      expect(apiRequest.getAggregationID).toHaveBeenCalledWith('AGGR');
    });

    it('в attachments получает вес DM из API', async () => {
      routing.pages = [{ path: 'attachments', active: true }];
      apiRequest.dmInfo.mockResolvedValue({ weight: 1200 });

      await expect(
        stateVariable.getWeight(0, `DM\x1D93ABCD`),
      ).resolves.toBe(1.2);
      expect(apiRequest.dmInfo).toHaveBeenCalledWith('DM');
    });
  });

  //   describe('checkLifeVariable', () => {
  //     it('должен найти переменную в шаблоне', () => {
  //       state_aggregation.aggregationCollection.printing_date.template_str.template =
  //         '{mandate}{lifetime}';

  //       const result = stateVariable.checkLifeVariable('mandate');

  //       expect(result).toBeTruthy();
  //       expect(result[0]).toBe('{mandate}');
  //     });

  //     it('должен вернуть undefined если переменная не найдена', () => {
  //       state_aggregation.aggregationCollection.printing_date.template_str.template =
  //         '{mandate}';

  //       const result = stateVariable.checkLifeVariable('nonexistent');

  //       expect(result).toBeUndefined();
  //     });
  //   });

  //   describe('writeVariable', () => {
  //     it('должен записать переменные в шаблон для level 0', async () => {
  //       // Arrange
  //       const lvl = 0;
  //       const code = '00123456789012345678';
  //       state_aggregation.aggregationCollection.printing_date.template_str.template =
  //         '{mandate}{weight}';
  //       state_aggregation.aggregationCollection.mandate = '2024-01-15';

  //       // Mock API
  //       apiRequest.getAggregationID.mockResolvedValue({ weight: 1500 });

  //       // Act
  //       await stateVariable.writeVariable(lvl, code);

  //       // Assert
  //       const variables =
  //         state_aggregation.aggregationCollection.printing_date.template_str
  //           .variable;
  //       expect(variables.mandate).toBeDefined();
  //       expect(variables.weight).toBeDefined();
  //     });

  //     it('должен вызвать API для получения веса при репринте', async () => {
  //       // Arrange
  //       state_aggregation.reprint = true;
  //       apiRequest.getAggregationID.mockResolvedValue({ weight: 2000 });

  //       // Act
  //       await stateVariable.writeVariable(0, '123456');

  //       // Assert
  //       expect(apiRequest.getAggregationID).toHaveBeenCalled();
  //     });

  //     it('должен вызвать state_debug.addRowDebugAction при ошибке', async () => {
  //       // Arrange
  //       apiRequest.getAggregationID.mockRejectedValue(new Error('API Error'));

  //       // Act
  //       await stateVariable.writeVariable(0, '123456');

  //       // Assert
  //       expect(state_debug.addRowDebugAction).toHaveBeenCalled();
  //     });
  //   });
});
