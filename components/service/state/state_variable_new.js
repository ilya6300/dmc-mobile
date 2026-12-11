import { error, tasksGreen } from '../../../style/var_style';
import apiRequest from '../api/api.request';
import routing from '../routing/routing';
import async_state from './async_state';
import state from './state';
import state_aggregation from './state_aggregation';
import state_debug from './state_debug';
import state_scan_code from './state_scan_code';
import state_sets from './state_sets';

const TEMPLATE_VARIABLE_REGEX = /\{([^}:]+)(?::[^}]*)?\}/g;

class StateVariableNew {
  templateVariables = [];

  extractTemplateVariables = template => {
    const matches = [...(template || '').matchAll(TEMPLATE_VARIABLE_REGEX)];
    return [...new Set(matches.map(match => match[1]))];
  };

  initTemplateVariables = () => {
    try {
      const template =
        state_aggregation.aggregationCollection.printing_date.template_str
          .template;
      const uniqueNames = this.extractTemplateVariables(template);
      this.templateVariables = uniqueNames.map(varName => ({
        var: varName,
        processed: false,
      }));
    } catch (e) {
      console.error('initTemplateVariables', e);
      this.templateVariables = [];
    }
  };

  initVariableValues = () => {
    this.templateVariables.forEach(({ var: variableName }) => {
      this.checkVariable(variableName, '');
    });
  };

  getUnprocessedVariables = () => {
    return this.templateVariables.filter(item => !item.processed);
  };

  notifyUnknownVariables = () => {
    const unknown = this.getUnprocessedVariables();
    if (unknown.length === 0) return true;
    const names = unknown.map(item => `{${item.var}}`).join(', ');
    state_debug.addRowDebugAction(
      'Неизвестные переменные в шаблоне',
      names,
      error,
    );
    state.visibleMessageServer(
      true,
      `Неизвестные переменные в шаблоне: ${names}`,
      'error',
    );
    return false;
  };

  checkVariable = (variable, value) => {
    try {
      state_aggregation.aggregationCollection.printing_date.template_str.variable[
        `${variable}`
      ] = value;
    } catch (e) {
      console.error(e);
      state_debug.addRowDebugAction(`Ошибка переменной ${variable}`, e, error);
    }
  };

  toLocaleDateFormat = date => {
    const formatDate = new Date(date);
    return formatDate.toLocaleDateString();
  };

  createSDate = date => {
    const d = new Date(date).toLocaleDateString();
    const end_d = String(d.match(/\d\d$/));
    const sd = d.replace(/\d\d\d\d$/, end_d);
    return sd;
  };

  convertorMMDD = date => {
    const d = new Date(date);
    const dString = d.toLocaleDateString().replace(/\.|.{4}$/gm, '');
    const dd = String(dString.match(/^.{2}/gm));
    const mm = String(dString.match(/.{2}$/gm));
    const mmdd = mm + dd;
    return mmdd;
  };

  convertorGGMMDD = date => {
    const d = new Date(date);
    const y = String(d.getFullYear()).slice(2);
    const m = (d.getMonth() + 1).toString().padStart(2, '0');
    const day = d.getDate().toString().padStart(2, '0');
    const createStringDate = `${y}${m}${day}`;
    return createStringDate;
  };

  convertorMMDDGG = date => {
    const d = new Date(date);
    const y = String(d.getFullYear()).slice(2);
    const m = (d.getMonth() + 1).toString().padStart(2, '0');
    const day = d.getDate().toString().padStart(2, '0');
    const createStringDate = `${m}.${day}.${y}`;
    return createStringDate;
  };

  convertorDateDotMmGggg = date => {
    const d = new Date(date);
    const y = String(d.getFullYear());
    const m = (d.getMonth() + 1).toString().padStart(2, '0');
    const createStringDate = `${m}.${y}`;
    return createStringDate;
  };

  convertorDateYYYYMM = date => {
    const d = new Date(date);
    const y = String(d.getFullYear());
    const m = (d.getMonth() + 1).toString().padStart(2, '0');
    const createStringDate = `${y}-${m}`;
    return createStringDate;
  };

  convertorMountNameGG = date => {
    const d = new Date(date);
    const y = String(d.getFullYear()).slice(2);
    const m = state.list_months[d.getMonth()];
    const createStringDate = `${m} ${y}`;
    return createStringDate;
  };

  lifeTime = () => {
    const mandate = state_aggregation.aggregationCollection.mandate;
    const value = state_aggregation.aggregationCollection.lifetime;
    const unit = state_aggregation.aggregationCollection.lifetime_unit;
    if (
      state_aggregation.aggregationCollection.expiration_date !== null &&
      state_aggregation.aggregationCollection.expiration_date !== ''
    ) {
      return state_aggregation.aggregationCollection.expiration_date;
    }
    const m_date = new Date(mandate);
    if (unit === 'DAYS') {
      m_date.setDate(m_date.getDate() + value);
    } else if (unit === 'MONTHS') {
      m_date.setMonth(m_date.getMonth() + value);
    } else if (unit === 'YEARS') {
      m_date.setFullYear(m_date.getFullYear() + value);
    }
    const resultDate = `${m_date.getFullYear()}-${(m_date.getMonth() + 1)
      .toString()
      .padStart(2, '0')}-${m_date.getDate().toString().padStart(2, '0')}`;
    return resultDate;
  };

  factoryID = async factory_id => {
    let result;
    if (factory_id !== null) {
      result = factory_id;
    } else {
      const factorys = await apiRequest.getFactoryID();
      factorys.forEach(async f => {
        if (f.is_default) {
          result = f.factory_number;
        }
      });
      return result;
    }
    return result;
  };

  resolveProductLine = index => {
    const product = state_aggregation.aggregationCollection.product;
    if (!product && product !== 0) {
      return '';
    }
    const bodyProducts = String(product).split('\n');
    return bodyProducts[index] ?? '';
  };

  resolveWeightGrams = async (lvl, code) => {
    try {
      let weight = 0;
      if (
        state_aggregation.type_aggretion !== 'serialization' &&
        state_aggregation.type_aggretion !== 'new' &&
        routing.pages.find(p => p.path !== 'attachments' && p.active)
      ) {
        if (state_aggregation?.weight === 0) {
          const _code = await apiRequest.getAggregationID(code);
          weight = _code.weight;
        } else {
          weight = state_aggregation.weight;
        }
      }
      if (state_aggregation.type_aggretion === 'serialization') {
        if (lvl === 0) {
          weight = state_aggregation.weight;
        } else {
          const result = state_aggregation.aggregationCollection.groupParent
            .map(w => w?.weight)
            .reduce((acc, value) => acc + value, 0);
          weight = result;
        }
      }
      if (state_aggregation.type_aggretion === 'new') {
        weight = state_aggregation.weight;
      }
      if (routing.pages.find(p => p.path === 'attachments' && p.active)) {
        const _code = await apiRequest.dmInfo(code.replace(/\u001d.*/, ''));
        weight = _code.weight;
      }
      return Number(weight);
    } catch (e) {
      console.error('getWeight', e);
      return 0;
    }
  };

  getWeight = async (lvl, code) => {
    const weightGrams = await this.resolveWeightGrams(lvl, code);
    return weightGrams / 1000;
  };

  getWeightLiderZero = async (len, lvl, code) => {
    const weight = await this.getWeightGramm(lvl, code);
    if (weight === 0) {
      return len === 6 ? '000000' : 0;
    }
    return String(weight).padStart(len, '0');
  };

  getWeightGramm = async (lvl, code) => {
    return this.resolveWeightGrams(lvl, code);
  };

  generatorEAN13 = async (
    lead_count,
    assortment_number_count,
    weight_count,
    lvl,
    code,
  ) => {
    let weight_gramm = await this.getWeightGramm(lvl, code);
    const assortment_number = String(
      state_aggregation.all_product?.assortment_number ||
        state_aggregation.aggregationCollection.assortment_number ||
        '0',
    );
    if (!weight_gramm || weight_gramm === null) {
      weight_gramm = 0;
    }
    const ean12 =
      lead_count +
      String(assortment_number || '0')
        .slice(-assortment_number_count)
        .padStart(assortment_number_count, '0') +
      String(weight_gramm || 0)
        .slice(-weight_count)
        .padStart(weight_count, '0');

    let oddSum = 0;
    let evenSum = 0;
    for (let i = 0; i < ean12.length; i++) {
      const digit = Number(ean12[i]);
      if (i % 2 === 0) {
        oddSum += digit;
      } else {
        evenSum += digit;
      }
    }
    const totalSum = oddSum + evenSum * 3;
    const controlDigit = (10 - (totalSum % 10)) % 10;
    return ean12 + controlDigit;
  };

  getDimensions = lvl => {
    return state_aggregation.structure_list_aggregation[lvl];
  };

  getBruttoWeightGramm = async code => {
    if (state_aggregation.reprint) {
      const _code = await apiRequest.getAggregationID(code);
      if (_code) {
        return _code.weight + async_state.package_weight * 1000;
      }
      return;
    }
    const package_weight_name =
      !state.checkVersionServer('1047') ? 'width_mm' : 'package_weight';
    if (state_aggregation.aggregationCollection.level !== 0) {
      const weight_count = state_aggregation.aggregationCollection.group.reduce(
        (acc, item) => acc + item.weight,
        0,
      );
      const childrenLevel = state_aggregation.aggregationCollection.level - 1;
      const weight_all =
        state_aggregation.aggregationCollection.dimensions[childrenLevel][
          package_weight_name
        ] *
          state_aggregation.aggregationCollection.group.length +
        async_state.package_weight * 1000 +
        weight_count;
      return weight_all;
    }
    return (
      state_aggregation.weight +
      state_aggregation.aggregationCollection.dimensions[0][package_weight_name]
    );
  };

  allUnits = lvl => {
    let thisLevel;
    let count;
    let upperLevel = true;
    if (
      state_aggregation.type_aggretion === 'serialization' &&
      lvl === 0
    ) {
      thisLevel = lvl - 1;
      count = state_aggregation.aggregation_counter;
    } else if (
      state_aggregation.type_aggretion === 'serialization' &&
      lvl === 1
    ) {
      thisLevel = lvl;
      count = state_aggregation.aggregation_counter_parent;
    } else {
      thisLevel = lvl;
      count = 1;
    }

    while (thisLevel >= 0) {
      for (let key in state_aggregation.structure_list_aggregation) {
        if (state_aggregation.structure_list_aggregation.hasOwnProperty(key)) {
          if (Number(key) === thisLevel) {
            if (upperLevel) {
              count =
                state_aggregation.type_aggretion === 'serialization' &&
                lvl === 1
                  ? state_aggregation.aggregationCollection.groupParent.length
                  : state_aggregation.aggregationCollection.group.length;
              upperLevel = false;
            } else {
              count =
                count * state_aggregation.structure_list_aggregation[key].size;
            }
          }
        }
      }
      thisLevel = thisLevel - 1;
    }

    return count;
  };

  getCount = async (lvl, code) => {
    if (
      state_aggregation.type_aggretion !== 'new' &&
      state_aggregation.type_aggretion !== 'serialization' &&
      state_sets.type_sets !== 'new'
    ) {
      const count = await apiRequest.getAggregationID(code);
      if (count) {
        if (
          count.number_in_task !== null ||
          count.number_in_task !== undefined
        ) {
          return count.number_in_task;
        }
      }
      return '';
    }
    return state_aggregation.structure_list_aggregation[lvl].verified + 1;
  };

  getCell = async code => {
    try {
      const aggr = await apiRequest.getAggregationID(code.replace(/\u001d.*/, ''));
      if (aggr?.place_in_warehouse !== null && aggr?.place_in_warehouse !== undefined) {
        return aggr.place_in_warehouse;
      }
      return '';
    } catch (e) {
      console.error('getCell error', e);
      return '';
    }
  };

  ai21 = async code => {
    try {
      if (
        /01\d{14}21/.test(code) &&
        (/\u001d/.test(code) || /\u001d/.test(state_aggregation.tail))
      ) {
        return code.replace(/01\d{14}21/, '').replace(/\u001d.*/, '');
      }
      return '';
    } catch (e) {
      console.error(e);
      return '';
    }
  };

  resolveBarcode = code => {
    const template =
      state_aggregation.aggregationCollection.printing_date.template_str.template;
    const BuTsplGsReG = /BARCODE.*\{barcode\}/;
    const BuReG = /BU.*\{barcode\}/;
    const barcode = code;
    const BuStringBarcodeGodex = BuReG.test(template);
    const BuStringBarcodeTSPL = BuTsplGsReG.test(template);

    if (state_aggregation.reprint) {
      if (BuStringBarcodeGodex) {
        state_debug.addRowDebugAction(
          'Код агрегата. Символ gs изменён на &G',
          '',
          tasksGreen,
        );
      }
      if (BuStringBarcodeTSPL) {
        state_debug.addRowDebugAction(
          'Код агрегата. Символ gs изменён на !102',
          '',
          tasksGreen,
        );
      }
    }

    const checkSSCCBarcode = barcodeValue => {
      if (!barcodeValue) return barcodeValue;
      return barcodeValue.match(state_aggregation.reg_x_sscc18)
        ? `00${barcodeValue}`
        : barcodeValue;
    };

    if (!state_aggregation.reprint) {
      if (!state_aggregation.kigu) {
        return checkSSCCBarcode(barcode);
      }
      return barcode;
    }
    if (!state_scan_code.this_lvl) {
      return `${checkSSCCBarcode(barcode)}${
        state_aggregation.tail !== null &&
        state_aggregation.tail.replace(/\u001d/g, '') !== 'null' &&
        state_aggregation.tail !== '\u001dnull'
          ? state_aggregation.tail
          : ''
      }`;
    }
    return state_aggregation.reg_x_sscc18.test(barcode)
      ? checkSSCCBarcode(barcode)
      : state_scan_code.scan_dm.replace(/null$/, '');
  };

  createResolvers = (lvl, code) => {
    const collection = state_aggregation.aggregationCollection;
    return {
      sscc: () =>
        state_aggregation.reg_x_sscc20.test(code)
          ? code.replace(/^00/, '')
          : code,
      pack_name: () => state_aggregation.structure_list_aggregation[lvl].name,
      taskid: () => collection.task,
      mandate: () =>
        String(new Date(collection.mandate).toLocaleDateString()),
      smandate: () => this.createSDate(collection.mandate),
      product_name: () => collection.product_name,
      lifetime: () => this.toLocaleDateFormat(this.lifeTime()),
      slifetime: () => this.createSDate(this.lifeTime()),
      expdate_17: () => this.convertorGGMMDD(this.lifeTime()),
      slifetime_mmddyy: () => this.convertorMMDDGG(this.lifeTime()),
      expdate_yyyymm: () => this.convertorDateYYYYMM(this.lifeTime()),
      expdate_mm_dot_yyyy: () => this.convertorDateDotMmGggg(this.lifeTime()),
      mandate_mm_dot_yyyy: () =>
        this.convertorDateDotMmGggg(collection.mandate),
      mandate_mmdd: () => this.convertorMMDD(collection.mandate),
      smandate_mmddyy: () => this.convertorMMDDGG(collection.mandate),
      mandate_dot_mmdd: () =>
        this.convertorDateDotMmGggg(collection.mandate),
      serial: () => collection.assortment_number,
      expdate_month_name_yyyy: () =>
        this.convertorMountNameGG(this.lifeTime()),
      mandate_month_name_yyyy: () =>
        this.convertorMountNameGG(collection.mandate),
      shift: () => collection.shift_number,
      batch: () => collection.stock_number,
      boil: () => collection.boiler_number,
      factory: () => this.factoryID(collection.factory),
      gtin: () => collection.gtin,
      product: () => collection.product,
      additional_text: () => collection.additional_text,
      weight: () => this.getWeight(lvl, code),
      weight_g: () => this.getWeightGramm(lvl, code),
      aggregate_size: () =>
        state_aggregation.structure_list_aggregation[lvl].size,
      package_size: () =>
        state_aggregation.type_aggretion === 'serialization' && lvl === 1
          ? collection.groupParent.length
          : collection.group.length,
      package_size_units: () => this.allUnits(lvl),
      ean13: () => this.generatorEAN13('22', 5, 5, lvl, code),
      ean13_2: () => this.generatorEAN13('2', 6, 5, lvl, code),
      ean13_3: () => this.generatorEAN13('23', 6, 4, lvl, code),
      mandate_11: () =>
        this.convertorGGMMDD(String(collection.mandate)).replace(/\./gm, ''),
      weight_3103: () => this.getWeightLiderZero(6, lvl, code),
      weight_04: () => this.getWeightLiderZero(4, lvl, code),
      weight_05: () => this.getWeightLiderZero(5, lvl, code),
      ean13barcode: () => collection.ean13barcode,
      pack_ean13barcode: () => collection.pack_ean13barcode,
      batch_10: () =>
        collection.stock_number !== null
          ? collection.stock_number.padStart(10, '0')
          : '',
      boil_10: () =>
        collection.boiler_number !== null
          ? collection.boiler_number.padStart(10, '0')
          : '',
      pack_gtin: () => {
        const gtin = this.getDimensions(lvl).gtin;
        return gtin !== null ? gtin : '';
      },
      counter: () => this.getCount(lvl, code),
      count: () => this.getCount(lvl, code),
      sizing_s: () => collection.beer_volume_ml,
      sizing_l: () => collection.beer_volume_ml / 1000,
      cell: () => this.getCell(code),
      gs: () => '\u001d',
      ai21: () => this.ai21(code),
      barcode: () => this.resolveBarcode(code),
      brutto_weight_g: () => this.getBruttoWeightGramm(code),
      brutto_weight_kg: async () =>
        (await this.getBruttoWeightGramm(code)) / 1000,
      line_name: () => collection.line_name,
    };
  };

  resolveVariable = async (variableName, lvl, code, resolvers) => {
    const productMatch = variableName.match(/^product(\d+)$/);
    if (productMatch) {
      return this.resolveProductLine(Number(productMatch[1]));
    }

    const resolver = resolvers[variableName];
    if (!resolver) {
      return null;
    }

    return resolver();
  };

  writeVariable = async (lvl, code) => {
    this.initTemplateVariables();
    this.initVariableValues();

    try {
      const resolvers = this.createResolvers(lvl, code);

      for (const item of this.templateVariables) {
        const value = await this.resolveVariable(
          item.var,
          lvl,
          code,
          resolvers,
        );
        if (value === null) {
          continue;
        }

        this.checkVariable(item.var, value);
        item.processed = true;

        if (item.var === 'product') {
          state_debug.addRowDebugAction(
            'Описания продукции',
            `${state_aggregation.aggregationCollection.product}`,
            tasksGreen,
          );
        }
      }

      return this.notifyUnknownVariables();
    } catch (e) {
      console.error('writeVariable', e);
      state_debug.addRowDebugAction('writeVariable', `${e}`, error);
      return false;
    }
  };
}

export default new StateVariableNew();
