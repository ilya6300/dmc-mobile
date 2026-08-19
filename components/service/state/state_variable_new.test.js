import stateVariableNew from './state_variable_new';
import state_aggregation from './state_aggregation';
import state_debug from './state_debug';
import state from './state';

jest.mock('../../../style/var_style', () => ({
  error: '#ff0000',
  tasksGreen: '#00ff00',
}));

jest.mock('../api/api.request', () => ({
  getAggregationID: jest.fn(),
  getFactoryID: jest.fn(),
  dmInfo: jest.fn(),
}));

jest.mock('./state_aggregation', () => ({
  aggregationCollection: {
    gtin: '07665585002196',
    mandate: '2026-07-08',
    task: 'TASK-42',
    product_name: 'тестовая Минеральная водица',
    lifetime: 2,
    expiration_date: '2028-07-07',
    lifetime_unit: 'YEARS',
    assortment_number: '987654321',
    shift_number: 3,
    stock_number: '12',
    boiler_number: '7',
    factory: 'F-01',
    product: 'Вода \nЛиния 1\nЛиния 2',
    additional_text: 'Здесь доп. текст для печати из карточки товара',
    ean13barcode: '7665585002196',
    pack_ean13barcode: '7665585002197',
    line_name: 'Тестовая линия',
    beer_volume_ml: 1000,
    level: 1,
    group: [{ weight: 100 }, { weight: 200 }],
    groupParent: [{ weight: 300 }],
    dimensions: [
      { level: 0, name: 'Упаковка', size: 6, package_weight: 50, gtin: '07665585002295' },
      { level: 1, name: 'Мини палет', size: 4, package_weight: 100, gtin: '07665585002296' },
    ],
    printing_date: {
      template_str: {
        template: '',
        variable: {},
      },
      setting_printer: {
        host: '10.76.10.146',
        port: 9102,
        type_printer: 'tspl',
      },
    },
  },
  type_aggretion: 'new',
  weight: 800,
  reprint: false,
  kigu: false,
  tail: null,
  reg_x_sscc18: /^\d{18}$/,
  reg_x_sscc20: /^\d{20}$/,
  structure_list_aggregation: [
    { size: 12, verified: 1, name: 'Упаковка', gtin: '07665585002295' },
    { size: 4, verified: 5, name: 'Мини палет', gtin: '07665585002296' },
  ],
  all_product: {
    assortment_number: '987654321',
  },
}));

jest.mock('./state_debug', () => ({
  addRowDebugAction: jest.fn(),
}));

jest.mock('../routing/routing', () => ({
  pages: [{ path: 'attachments', active: false }],
}));

jest.mock('./async_state', () => ({
  package_weight: 20,
}));

jest.mock('./state_scan_code', () => ({
  this_lvl: false,
  scan_dm: '',
}));

jest.mock('./state_sets', () => ({
  type_sets: 'old',
}));

jest.mock('./state', () => ({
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
  version_server: 10480000,
  visibleMessageServer: jest.fn(),
}));

const setTemplate = template => {
  state_aggregation.aggregationCollection.printing_date.template_str.template =
    template;
  state_aggregation.aggregationCollection.printing_date.template_str.variable =
    {};
};

describe('stateVariableNew', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    state_aggregation.reprint = false;
    state_aggregation.kigu = false;
    state_aggregation.type_aggretion = 'new';
    state_aggregation.aggregationCollection.expiration_date = '2028-07-07';
    setTemplate('');
  });

  describe('extractTemplateVariables', () => {
    it('должен находить переменные в формате {var}', () => {
      const template =
        'TEXT 1,1,"ARIAL",0,12,12,"{mandate}"\nTEXT 2,2,"ARIAL",0,12,12,"{taskid}"';

      const result = stateVariableNew.extractTemplateVariables(template);

      expect(result).toEqual(['mandate', 'taskid']);
    });

    it('должен находить переменные без внешних кавычек', () => {
      const template = 'TEXT {mandate}\nTEXT {taskid}';

      const result = stateVariableNew.extractTemplateVariables(template);

      expect(result).toEqual(['mandate', 'taskid']);
    });

    it('должен возвращать уникальные имена переменных', () => {
      const template = 'A {mandate} B {mandate} C {taskid}';

      const result = stateVariableNew.extractTemplateVariables(template);

      expect(result).toEqual(['mandate', 'taskid']);
    });

    it('должен извлекать имя переменной без суффикса формата', () => {
      const template = 'TEXT {mandate:dd.MM.yyyy}';

      const result = stateVariableNew.extractTemplateVariables(template);

      expect(result).toEqual(['mandate']);
    });
  });

  describe('writeVariable — неизвестные переменные', () => {
    it('должен вернуть false и показать сообщение для неизвестной переменной', async () => {
      setTemplate('TEXT 1,1,"ARIAL",0,12,12,"{unknown_var}"');

      const result = await stateVariableNew.writeVariable(0, '123456789012345678');

      expect(result).toBe(false);
      expect(state.visibleMessageServer).toHaveBeenCalledWith(
        true,
        'Неизвестные переменные в шаблоне: {unknown_var}',
        'error',
      );
      expect(state_debug.addRowDebugAction).toHaveBeenCalledWith(
        'Неизвестные переменные в шаблоне',
        '{unknown_var}',
        expect.anything(),
      );
    });

    it('должен вернуть true, если все переменные обработаны', async () => {
      setTemplate('TEXT 1,1,"ARIAL",0,12,12,"{taskid}"');

      const result = await stateVariableNew.writeVariable(0, '123456789012345678');

      expect(result).toBe(true);
      expect(state.visibleMessageServer).not.toHaveBeenCalled();
    });
  });

  describe('writeVariable — расчёт переменных', () => {
    it('должен записать taskid из задания', async () => {
      setTemplate('TEXT 1,1,"ARIAL",0,12,12,"{taskid}"');

      await stateVariableNew.writeVariable(0, '123456789012345678');

      expect(
        state_aggregation.aggregationCollection.printing_date.template_str
          .variable.taskid,
      ).toBe('TASK-42');
    });

    it('должен записать additional_text из задания', async () => {
      setTemplate('TEXT 1,1,"ARIAL",0,12,12,"{additional_text}"');

      await stateVariableNew.writeVariable(0, '123456789012345678');

      expect(
        state_aggregation.aggregationCollection.printing_date.template_str
          .variable.additional_text,
      ).toBe('Здесь доп. текст для печати из карточки товара');
    });

    it('должен записать aggregate_size из structure_list_aggregation', async () => {
      setTemplate('TEXT 1,1,"ARIAL",0,12,12,"{aggregate_size}"');

      await stateVariableNew.writeVariable(0, '123456789012345678');

      expect(
        state_aggregation.aggregationCollection.printing_date.template_str
          .variable.aggregate_size,
      ).toBe(12);
    });

    it('должен срезать лидирующие 00 для sscc из 20 цифр', async () => {
      setTemplate('TEXT 1,1,"ARIAL",0,12,12,"{sscc}"');

      await stateVariableNew.writeVariable(0, '00123456789012345678');

      expect(
        state_aggregation.aggregationCollection.printing_date.template_str
          .variable.sscc,
      ).toBe('123456789012345678');
    });

    it('должен оставить sscc из 18 цифр без изменений', async () => {
      setTemplate('TEXT 1,1,"ARIAL",0,12,12,"{sscc}"');

      await stateVariableNew.writeVariable(0, '123456789012345678');

      expect(
        state_aggregation.aggregationCollection.printing_date.template_str
          .variable.sscc,
      ).toBe('123456789012345678');
    });

    it('должен дополнять batch_10 лидирующими нулями', async () => {
      setTemplate('TEXT 1,1,"ARIAL",0,12,12,"{batch_10}"');

      await stateVariableNew.writeVariable(0, '123456789012345678');

      expect(
        state_aggregation.aggregationCollection.printing_date.template_str
          .variable.batch_10,
      ).toBe('0000000012');
    });

    it('должен дополнять boil_10 лидирующими нулями', async () => {
      setTemplate('TEXT 1,1,"ARIAL",0,12,12,"{boil_10}"');

      await stateVariableNew.writeVariable(0, '123456789012345678');

      expect(
        state_aggregation.aggregationCollection.printing_date.template_str
          .variable.boil_10,
      ).toBe('0000000007');
    });

    it('должен брать lifetime из expiration_date задания', async () => {
      setTemplate('TEXT 1,1,"ARIAL",0,12,12,"{lifetime}"');

      await stateVariableNew.writeVariable(0, '123456789012345678');

      const lifetime =
        state_aggregation.aggregationCollection.printing_date.template_str
          .variable.lifetime;
      expect(lifetime).toBe(
        stateVariableNew.toLocaleDateFormat('2028-07-07'),
      );
    });

    it('должен записать product0 как первую строку описания', async () => {
      setTemplate('TEXT 1,1,"ARIAL",0,12,12,"{product0}"');

      await stateVariableNew.writeVariable(0, '123456789012345678');

      expect(
        state_aggregation.aggregationCollection.printing_date.template_str
          .variable.product0,
      ).toBe('Вода ');
    });

    it('должен записать product1 как вторую строку описания', async () => {
      setTemplate('TEXT 1,1,"ARIAL",0,12,12,"{product1}"');

      await stateVariableNew.writeVariable(0, '123456789012345678');

      expect(
        state_aggregation.aggregationCollection.printing_date.template_str
          .variable.product1,
      ).toBe('Линия 1');
    });

    it('должен добавить 00 к barcode для sscc из 18 цифр', async () => {
      setTemplate('TEXT 1,1,"ARIAL",0,12,12,"{barcode}"');

      await stateVariableNew.writeVariable(0, '123456789012345678');

      expect(
        state_aggregation.aggregationCollection.printing_date.template_str
          .variable.barcode,
      ).toBe('00123456789012345678');
    });

    it('должен оставить barcode без изменений, если это не sscc', async () => {
      setTemplate('TEXT 1,1,"ARIAL",0,12,12,"{barcode}"');
      const dmCode = '010460406000301021ABC123';

      await stateVariableNew.writeVariable(0, dmCode);

      expect(
        state_aggregation.aggregationCollection.printing_date.template_str
          .variable.barcode,
      ).toBe(dmCode);
    });

    it('должен записать count как verified + 1 при сборе агрегата', async () => {
      setTemplate('TEXT 1,1,"ARIAL",0,12,12,"{count}"');

      await stateVariableNew.writeVariable(0, '123456789012345678');

      expect(
        state_aggregation.aggregationCollection.printing_date.template_str
          .variable.count,
      ).toBe(2);
    });

    it('должен записать weight в килограммах при сборе агрегата', async () => {
      setTemplate('TEXT 1,1,"ARIAL",0,12,12,"{weight}"');

      await stateVariableNew.writeVariable(0, '123456789012345678');

      expect(
        state_aggregation.aggregationCollection.printing_date.template_str
          .variable.weight,
      ).toBe(0.8);
    });

    it('должен записать weight_g в граммах', async () => {
      setTemplate('TEXT 1,1,"ARIAL",0,12,12,"{weight_g}"');

      await stateVariableNew.writeVariable(0, '123456789012345678');

      expect(
        state_aggregation.aggregationCollection.printing_date.template_str
          .variable.weight_g,
      ).toBe(800);
    });

    it('должен записать gs как символ GS', async () => {
      setTemplate('TEXT 1,1,"ARIAL",0,12,12,"{gs}"');

      await stateVariableNew.writeVariable(0, '123456789012345678');

      expect(
        state_aggregation.aggregationCollection.printing_date.template_str
          .variable.gs,
      ).toBe('\u001d');
    });

    it('должен извлечь ai21 из кода между 01..21 и gs', async () => {
      setTemplate('TEXT 1,1,"ARIAL",0,12,12,"{ai21}"');
      const code = `010460406000301021SERIAL123\u001d9300AB`;

      await stateVariableNew.writeVariable(0, code);

      expect(
        state_aggregation.aggregationCollection.printing_date.template_str
          .variable.ai21,
      ).toBe('SERIAL123');
    });

    it('должен обработать известные и сообщить только о неизвестных переменных', async () => {
      setTemplate(
        'TEXT 1,1,"ARIAL",0,12,12,"{taskid}"\nTEXT 2,2,"ARIAL",0,12,12,"{abc}"',
      );

      const result = await stateVariableNew.writeVariable(0, '123456789012345678');

      expect(result).toBe(false);
      expect(
        state_aggregation.aggregationCollection.printing_date.template_str
          .variable.taskid,
      ).toBe('TASK-42');
      expect(state.visibleMessageServer).toHaveBeenCalledWith(
        true,
        'Неизвестные переменные в шаблоне: {abc}',
        'error',
      );
    });
  });

  describe('writeVariable — повтор печати barcode', () => {
    it('должен логировать замену gs на !102 для tspl при BARCODE.*{barcode}', async () => {
      setTemplate('BARCODE 100,100,"128","{barcode}"');
      state_aggregation.reprint = true;

      await stateVariableNew.writeVariable(0, '123456789012345678');

      expect(state_debug.addRowDebugAction).toHaveBeenCalledWith(
        'Код агрегата. Символ gs изменён на !102',
        '',
        expect.anything(),
      );
    });

    it('должен логировать замену gs на &G для godex при BU.*{barcode}', async () => {
      setTemplate('BU 100,100,"{barcode}"');
      state_aggregation.reprint = true;

      await stateVariableNew.writeVariable(0, '123456789012345678');

      expect(state_debug.addRowDebugAction).toHaveBeenCalledWith(
        'Код агрегата. Символ gs изменён на &G',
        '',
        expect.anything(),
      );
    });
  });
});
