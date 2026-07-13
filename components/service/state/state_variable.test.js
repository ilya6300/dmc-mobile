// state_variable.test.js
import stateVariable from './state_variable';
import state_aggregation from './state_aggregation';
import apiRequest from '../api/api.request';
import state_debug from './state_debug';
import routing from '../routing/routing';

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
  structure_list_aggregation: [{ size: 12, verified: 1 }],
  // ... остальные поля
}));

jest.mock('./state_debug', () => ({
  addRowDebugAction: jest.fn(),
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
    // checkLifeVariable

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
