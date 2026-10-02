const GS = '\x1D';

jest.mock('./state_scan_code', () => ({
  fnc1: false,
}));

jest.mock('./state_aggregation', () => ({
  reg_x_sscc18: /^\d{18}$/,
  reg_x_sscc20: /^\d{20}$/,
}));

jest.mock('./state', () => ({
  __esModule: true,
  default: {
    reg_x_tail: new RegExp(
      `(${GS}93.*)|(${GS}91.*)|(${GS}92.*)|(${GS}3103.*)|(${GS}8005.*)`,
      'g',
    ),
  },
}));

import state_structure_dm from './state_structure_dm';

/** DataMatrix воды (gtin 07665585002196), пример из PLAN / state.debug */
const WATER_DM_CODE = `0107665585002196215'-fg6wCT9Vql${GS}93dGVz`;

/** КИГУ (gtin 07665585002295 из dimensions['0'] задания 1358767) */
const KIGU_CODE = `0107665585002295215KIGU000000001${GS}93dGVz`;

const TASK_1358767 = {
  id: 1358767,
  product: { gtin: '07665585002196' },
  dimensions: {
    '0': { gtin: '07665585002295', name: 'Упаковка', size: 6 },
  },
};

const SSCC_18 = '123456789012345678';
const SSCC_20 = '12345678901234567890';
const KITU_CODE = 'INTERNAL-KITU-NOT-GS1';
/** КИТУ 1 уровня: префикс 01+GTIN, но без символа GS (разделитель — дефис) */
const KITU_LEVEL1_CODE = '0107665585002196-02100926LJBWCMKN';
const VALID_EAN13 = '7665585002196';
/** Те же 13 цифр, неверная контрольная цифра (валидный код заканчивается на 6) */
const INVALID_EAN13_CHECKSUM = '7665585002190';

describe('state_structure_dm.identifyCode', () => {
  describe('DataMatrix воды по product.gtin', () => {
    it('должен классифицировать код как DM при совпадении GTIN с product.gtin', () => {
      const result = state_structure_dm.identifyCode(WATER_DM_CODE, {
        dbKind: 'unit',
        task: TASK_1358767,
      });

      expect(result.type).toBe('DM');
      expect(result.typeLabel).toBe('DataMatrix');
      expect(result.confidence).toBe('certain');
      expect(result.crptEligible).toBe(true);
      expect(result.parsed?.gtin).toBe('07665585002196');
      expect(typeof result.valid).toBe('boolean');
      expect(result.structure).not.toBeNull();
    });
  });

  describe('КИГУ по dimensions[0].gtin задания 1358767', () => {
    it('должен классифицировать код как KIGU при совпадении GTIN с dimensions[0].gtin', () => {
      const result = state_structure_dm.identifyCode(KIGU_CODE, {
        dbKind: 'aggregate',
        task: TASK_1358767,
      });

      expect(result.type).toBe('KIGU');
      expect(result.typeLabel).toBe('КИГУ');
      expect(result.confidence).toBe('certain');
      expect(result.crptEligible).toBe(true);
      expect(result.parsed?.gtin).toBe('07665585002295');
      expect(typeof result.valid).toBe('boolean');
      expect(result.structure).not.toBeNull();
    });
  });

  describe('EAN13', () => {
    it('должен классифицировать валидный EAN13 без ЦРПТ', () => {
      const result = state_structure_dm.identifyCode(VALID_EAN13);

      expect(result.type).toBe('EAN13');
      expect(result.typeLabel).toBe('EAN13');
      expect(result.valid).toBe(true);
      expect(result.crptEligible).toBe(false);
      expect(result.error).toBeNull();
    });

    it('должен возвращать valid: false и сообщение об ошибке при неверной контрольной цифре', () => {
      const result = state_structure_dm.identifyCode(INVALID_EAN13_CHECKSUM);

      expect(result.type).toBe('EAN13');
      expect(result.valid).toBe(false);
      expect(result.error).toBe('Неверная контрольная цифра EAN13');
    });

    it('регрессия: KITU_CODE по-прежнему классифицируется как KITU, не EAN13', () => {
      const result = state_structure_dm.identifyCode(KITU_CODE);

      expect(result.type).toBe('KITU');
      expect(result.typeLabel).toBe('КИТУ');
    });
  });

  describe('SSCC', () => {
    it('должен классифицировать 18-значный SSCC с запросом ЦРПТ', () => {
      const result = state_structure_dm.identifyCode(SSCC_18);

      expect(result.type).toBe('SSCC');
      expect(result.typeLabel).toBe('SSCC');
      expect(result.valid).toBeNull();
      expect(result.crptEligible).toBe(true);
      expect(result.confidence).toBe('certain');
      expect(result.structure).toBeNull();
      expect(result.error).toBeNull();
    });

    it('должен классифицировать 20-значный SSCC без ЦРПТ', () => {
      const result = state_structure_dm.identifyCode(SSCC_20);

      expect(result.type).toBe('SSCC');
      expect(result.typeLabel).toBe('SSCC');
      expect(result.valid).toBeNull();
      expect(result.crptEligible).toBe(true);
      expect(result.confidence).toBe('certain');
    });
  });

  describe('произвольный КИТУ', () => {
    it('должен классифицировать не-GS1 код как KITU с запросом ЦРПТ', () => {
      const result = state_structure_dm.identifyCode(KITU_CODE);

      expect(result.type).toBe('KITU');
      expect(result.typeLabel).toBe('КИТУ');
      expect(result.valid).toBeNull();
      expect(result.crptEligible).toBe(true);
      expect(result.confidence).toBe('certain');
      expect(result.structure).toBeNull();
      expect(result.parsed).toBeNull();
    });

    it('должен классифицировать КИТУ 1 уровня с префиксом 01+GTIN без GS как KITU, не DataMatrix', () => {
      const result = state_structure_dm.identifyCode(KITU_LEVEL1_CODE, {
        dbKind: 'unit',
        task: TASK_1358767,
      });

      expect(result.type).toBe('KITU');
      expect(result.typeLabel).toBe('КИТУ');
      expect(result.type).not.toBe('DM');
      expect(result.crptEligible).toBe(true);
      expect(result.structure).toBeNull();
    });
  });

  describe('GS1-код без задания', () => {
    it('должен возвращать MARKING, а не KITU, для GS1 без контекста задания', () => {
      const result = state_structure_dm.identifyCode(WATER_DM_CODE, {
        dbKind: 'missing',
        task: null,
      });

      expect(result.type).toBe('MARKING');
      expect(result.type).not.toBe('KITU');
      expect(result.typeLabel).toBe('DataMatrix / КИГУ');
      expect(result.confidence).toBe('fallback');
      expect(result.crptEligible).toBe(true);
      expect(result.structure).not.toBeNull();
    });
  });

  describe('пустой код', () => {
    it('должен возвращать ошибку и crptEligible: false', () => {
      const result = state_structure_dm.identifyCode('');

      expect(result.error).toBe('Пустой код');
      expect(result.crptEligible).toBe(false);
    });
  });

  describe('молоко с AI 3103', () => {
    const MILK_WEIGHTED_DM = `01078086318577262152.NQR${GS}93dGVz${GS}3103000989`;

    it('должен быть валидным: база 01+21+93 без учёта хвоста GS+3103', () => {
      const result = state_structure_dm.identifyCode(MILK_WEIGHTED_DM, {
        task: null,
      });

      expect(result.valid).toBe(true);
      expect(result.parsed?.gtin).toBe('07808631857726');
      expect(result.parsed?.serial).toBe('52.NQR');
      expect(result.parsed?.weight).toBe('000989');
    });
  });
});
