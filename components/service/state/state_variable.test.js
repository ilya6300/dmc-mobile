// state_variable.test.js
import stateVariable from './state_variable';
import state_aggregation from './state_aggregation';
import apiRequest from '../api/api.request';
import state_debug from './state_debug';
import routing from '../routing/routing';

// Моки внешних модулей
jest.mock('../api/api.request', () => ({
  getAggregationID: jest.fn(),
  getFactoryID: jest.fn(),
  dmInfo: jest.fn(),
}));

jest.mock('./state_aggregation', () => ({
  aggregationCollection: {
    printing_date: {
      template_str: {
        template: '{mandate}{lifetime}{weight}',
        variable: {},
      },
    },
    mandate: '2024-01-15',
    product: 'Товар\nЛиния 1\nЛиния 2',
    // ... остальные поля
  },
  type_aggretion: 'new',
  weight: 1500,
  structure_list_aggregation: [{ size: 12, verified: 1 }],
  // ... остальные поля
}));

jest.mock('./state_debug', () => ({
  addRowDebugAction: jest.fn(),
}));

jest.mock('../routing/routing', () => ({
  pages: [{ path: 'attachments', active: false }],
}));

describe('stateVariable', () => {
  beforeEach(() => {
    // Сброс моков перед каждым тестом
    jest.clearAllMocks();
    // Очистка переменных шаблона
    state_aggregation.aggregationCollection.printing_date.template_str.variable = {};
  });

  describe('checkLifeVariable', () => {
    it('должен найти переменную в шаблоне', () => {
      state_aggregation.aggregationCollection.printing_date.template_str.template = '{mandate}{lifetime}';
      
      const result = stateVariable.checkLifeVariable('mandate');
      
      expect(result).toBeTruthy();
      expect(result[0]).toBe('{mandate}');
    });

    it('должен вернуть undefined если переменная не найдена', () => {
      state_aggregation.aggregationCollection.printing_date.template_str.template = '{mandate}';
      
      const result = stateVariable.checkLifeVariable('nonexistent');
      
      expect(result).toBeUndefined();
    });
  });

  describe('writeVariable', () => {
    it('должен записать переменные в шаблон для level 0', async () => {
      // Arrange
      const lvl = 0;
      const code = '00123456789012345678';
      state_aggregation.aggregationCollection.printing_date.template_str.template = '{mandate}{weight}';
      state_aggregation.aggregationCollection.mandate = '2024-01-15';
      
      // Mock API
      apiRequest.getAggregationID.mockResolvedValue({ weight: 1500 });
      
      // Act
      await stateVariable.writeVariable(lvl, code);
      
      // Assert
      const variables = state_aggregation.aggregationCollection.printing_date.template_str.variable;
      expect(variables.mandate).toBeDefined();
      expect(variables.weight).toBeDefined();
    });

    it('должен вызвать API для получения веса при репринте', async () => {
      // Arrange
      state_aggregation.reprint = true;
      apiRequest.getAggregationID.mockResolvedValue({ weight: 2000 });
      
      // Act
      await stateVariable.writeVariable(0, '123456');
      
      // Assert
      expect(apiRequest.getAggregationID).toHaveBeenCalled();
    });

    it('должен вызвать state_debug.addRowDebugAction при ошибке', async () => {
      // Arrange
      apiRequest.getAggregationID.mockRejectedValue(new Error('API Error'));
      
      // Act
      await stateVariable.writeVariable(0, '123456');
      
      // Assert
      expect(state_debug.addRowDebugAction).toHaveBeenCalled();
    });
  });
});