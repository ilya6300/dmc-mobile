import { error, tasksGreen } from '../../../style/var_style';
import apiRequest from '../api/api.request';
import routing from '../routing/routing';
import async_state from './async_state';
import state from './state';
import state_aggregation from './state_aggregation';
import state_debug from './state_debug';
import state_scan_code from './state_scan_code';
import state_sets from './state_sets';

class stateVariable {
  templateVariables = [];

  initTemplateVariables = () => {
    try {
      const template =
        state_aggregation.aggregationCollection.printing_date.template_str
          .template;
      if (!template) {
        this.templateVariables = [];
        return;
      }
      const matches = template.match(/\{([^}:]+)(?::[^}]*)?\}/g) || [];
      const uniqueNames = [
        ...new Set(matches.map(m => m.replace(/\{([^}:]+).*/, '$1'))),
      ];
      this.templateVariables = uniqueNames.map(varName => ({
        var: varName,
        processed: false,
      }));
    } catch (e) {
      console.error(
        'Переменные печати: ошибка инициализации шаблона',
        e?.message ?? e,
      );
      this.templateVariables = [];
    }
  };

  markVariableProcessed = variable => {
    const item = this.templateVariables.find(v => v.var === variable);
    if (item) {
      item.processed = true;
    }
  };

  getUnprocessedVariables = () => {
    return this.templateVariables.filter(v => !v.processed);
  };

  applyVariable = async (variable, valueOrFn) => {
    if (!this.checkLifeVariable(variable)) return;
    const value =
      typeof valueOrFn === 'function' ? await valueOrFn() : valueOrFn;
    this.checkVariable(variable, value);
    this.markVariableProcessed(variable);
  };

  notifyUnknownVariables = () => {
    const unknown = this.getUnprocessedVariables();
    if (unknown.length === 0) return true;
    const names = unknown.map(v => `{${v.var}}`).join(', ');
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

  checkLifeVariable = variable => {
    try {
      const template =
        state_aggregation.aggregationCollection.printing_date.template_str
          .template;

      const regString = new RegExp(`{${variable}(:.*)?}`);

      if (!regString) return;

      // const varReal = template.match(regString.replace(/:.*/g, ''));
      const varReal = template.match(regString);

      return varReal;
    } catch (e) {
      console.error('checkLifeVariable', `{${variable}}`, e);
    }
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

  getAllVariable = () => {
    try {
      const variables =
        state_aggregation.aggregationCollection.printing_date.template_str.template.match(
          /"{.*}"/gm,
        );
      if (variables === null) return;
      variables.forEach(v => {
        this.checkVariable(v.replace(/["\{\}']/gm, ''), '');
      });
    } catch (e) {
      console.error('getAllVariable  =', e);
    }
  };
  // Сокращает год до 2х знаков
  createSDate = date => {
    const d = new Date(date).toLocaleDateString();
    const end_d = String(d.match(/\d\d$/));
    const sd = d.replace(/\d\d\d\d$/, end_d);
    return sd;
  };
  // ММДД
  convertorMMDD = date => {
    const d = new Date(date);
    const dString = d.toLocaleDateString().replace(/\.|.{4}$/gm, '');
    const dd = String(dString.match(/^.{2}/gm));
    const mm = String(dString.match(/.{2}$/gm));
    const mmdd = mm + dd;
    return mmdd;
  };
  // ГГММДД
  convertorGGMMDD = date => {
    const d = new Date(date);
    const y = String(d.getFullYear()).slice(2);
    const m = (d.getMonth() + 1).toString().padStart(2, '0');
    const day = d.getDate().toString().padStart(2, '0');
    const createStringDate = `${y}${m}${day}`;
    return createStringDate;
  };
  // ММ.ДД.ГГ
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
  // Скрок годности в yyyy-mm
  convertorDateYYYYMM = date => {
    const d = new Date(date);
    const y = String(d.getFullYear());
    const m = (d.getMonth() + 1).toString().padStart(2, '0');
    const createStringDate = `${y}-${m}`;
    return createStringDate;
  };
  //expdate_month_name_yyyy mandate_month_name_yyyy
  convertorMountNameGG = date => {
    const d = new Date(date);
    const y = String(d.getFullYear()).slice(2);
    const m = state.list_months[d.getMonth()];
    const createStringDate = `${m} ${y}`;
    return createStringDate;
  };
  // Расчитываем срок годности
  lifeTime = () => {
    const mandate = state_aggregation.aggregationCollection.mandate;
    const value = state_aggregation.aggregationCollection.lifetime;
    const unit = state_aggregation.aggregationCollection.lifetime_unit;
    if (
      state_aggregation.aggregationCollection.expiration_date !== null &&
      state_aggregation.aggregationCollection.expiration_date !== ''
    ) {
      return state_aggregation.aggregationCollection.expiration_date;
    } else {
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
    }
  };
  // Номер завода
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
  };
  // Описание product
  getProduct = async () => {
    state_debug.addRowDebugAction(
      `Описания продукции`,
      `${state_aggregation.aggregationCollection.product}`,
      tasksGreen,
    );
    if (
      !state_aggregation.aggregationCollection.product &&
      state_aggregation.aggregationCollection.product === null &&
      state_aggregation.aggregationCollection.product === ''
    )
      return '';
    const array = Array.from({ length: 50 }, (v, k) => k);
    // if (state_aggregation.aggregationCollection.product.includes(`\n`)) {
    const bodyProducs =
      state_aggregation.aggregationCollection.product.split(`\n`);
    array.map(i => {
      const _variable =
        state_aggregation.aggregationCollection.printing_date.template_str.template.includes(
          `product${i}`,
        );
      if (!_variable) return;
      if (!bodyProducs[i]) {
        this.checkVariable(`product${i}`, '');
      } else {
        this.checkVariable(`product${i}`, bodyProducs[i]);
      }
      this.markVariableProcessed(`product${i}`);
    });
    if (this.checkLifeVariable('product')) {
      this.checkVariable(
        'product',
        state_aggregation.aggregationCollection.product,
      );
      this.markVariableProcessed('product');
    }
  };

  // Вес в граммах из стора/API (без перевода в кг)
  resolveWeightGrams = async (lvl, code) => {
    let weight = 0;
    try {
      // для повтора печати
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
      // сериализация
      if (state_aggregation.type_aggretion === 'serialization') {
        if (lvl === 0) {
          weight = state_aggregation.weight;
        } else {
          const result = state_aggregation.aggregationCollection.groupParent
            .map(w => {
              const itemWeight = Number(w?.weight);
              return Number.isInteger(itemWeight) && itemWeight >= 0
                ? itemWeight
                : 0;
            })
            .reduce((acc, value) => acc + value, 0);
          weight = result;
        }
      }

      // сбор агрегата
      // сериализация
      if (state_aggregation.type_aggretion === 'new') {
        weight = state_aggregation.weight;
      }

      if (routing.pages.find(p => p.path === 'attachments' && p.active)) {
        const _code = await apiRequest.dmInfo(code.replace(/.*/, ''));
        weight = _code.weight;
      }
    } catch (e) {
      console.error(
        'Переменные печати: ошибка получения веса',
        e?.message ?? e,
      );
      weight = 0;
    }
    return Number(weight);
  };

  // Вес
  getWeight = async (lvl, code) => {
    const weightGrams = await this.resolveWeightGrams(lvl, code);
    if (!Number.isInteger(weightGrams) || weightGrams < 0) {
      throw new Error('Вес должен быть целым неотрицательным числом граммов');
    }
    return weightGrams / 1000;
  };
  // Вес 3103
  getWeightLiderZero = async (len, lvl, code) => {
    const weight = await this.getWeightGramm(lvl, code);
    if (weight === 0) {
      return len === 6 ? '000000' : 0;
    }
    if (len === 6 && weight > 999999) {
      throw new Error('Вес для {weight_3103} превышает 999999 граммов');
    }
    return String(weight).padStart(len, '0');
  };
  // Вес в граммах
  getWeightGramm = async (lvl, code) => {
    const weightGrams = await this.resolveWeightGrams(lvl, code);
    if (!Number.isInteger(weightGrams) || weightGrams < 0) {
      throw new Error('Вес должен быть целым неотрицательным числом граммов');
    }
    return weightGrams;
  };
  // EAN 13
  generatorEAN13 = async (
    lead_count,
    assortment_number_count,
    weight_count,
    lvl,
    code,
  ) => {
    let weight_gramm = await this.getWeightGramm(lvl, code);
    const assortment_number = String(
      state_aggregation.all_product.assortment_number || '0',
    );
    // если вес не найден считаем из карты
    if (!weight_gramm || weight_gramm === null) {
      weight_gramm = 0;
    }
    // Формируем первые 12 цифр
    const ean12 =
      lead_count +
      String(assortment_number || '0')
        .slice(-assortment_number_count)
        .padStart(assortment_number_count, '0') +
      String(weight_gramm || 0)
        .slice(-weight_count) // ← добавить обрезку справа
        .padStart(weight_count, '0'); // Гарантируем, что их ровно 12

    let oddSum = 0; // Нечетные позиции (1, 3, 5...) - индекс 0, 2, 4...
    let evenSum = 0; // Четные позиции (2, 4, 6...) - индекс 1, 3, 5...

    for (let i = 0; i < ean12.length; i++) {
      const digit = Number(ean12[i]);
      if (i % 2 === 0) {
        oddSum += digit;
      } else {
        evenSum += digit;
      }
    }

    const totalSum = oddSum + evenSum * 3;
    const controlDigit = (10 - (totalSum % 10)) % 10; // Правильное округление до ближайшего десятка

    return ean12 + controlDigit;
  };
  // Получить уровень агрегации
  getDimensions = lvl => {
    return state_aggregation.structure_list_aggregation[lvl];
  };
  // Расчитать вес брутто с учётом веса паллета
  getBruttoWeightGramm = async code => {
    // Если повтор печати
    if (state_aggregation.reprint) {
      const _code = await apiRequest.getAggregationID(code);
      if (_code) {
        return _code.weight + async_state.package_weight * 1000;
      }
      return;
    }
    // Берём значение веса в зависимости от версионности dmc сервера
    const package_weight_name =
      !state.checkVersionServer('1047') ? 'width_mm' : 'package_weight';
    // Если не повтор печати
    if (state_aggregation.aggregationCollection.level !== 0) {
      const weight_count = state_aggregation.aggregationCollection.group.reduce(
        (acc, item) => {
          const itemWeight = Number(item.weight);
          return Number.isInteger(itemWeight) && itemWeight >= 0
            ? acc + itemWeight
            : acc;
        },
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
    } else {
      return (
        state_aggregation.weight +
        state_aggregation.aggregationCollection.dimensions[0][
          package_weight_name
        ]
      );
    }
  };
  // Расчитать количество штучного количества в агрегате
  allUnits = lvl => {
    let thisLevel;
    let count;
    let upperLevel = true;
    if (
      // state_aggregation.type_aggretion === 'new' ||
      state_aggregation.type_aggretion === 'serialization' &&
      lvl === 0
    ) {
      thisLevel = lvl - 1;
      count = state_aggregation.aggregation_counter;
    } else if (
      // state_aggregation.type_aggretion === 'new' ||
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
  // count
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
      } else {
        return '';
      }
    } else {
      return state_aggregation.structure_list_aggregation[lvl].verified + 1;
    }
  };
  //cell
   getCell = async code => {
    try {
      const aggr = await apiRequest.getAggregationID(code.replace(/.*/, ''));
      let place_in_warehouse;
      if (aggr) {
        if (aggr.place_in_warehouse !== null) {
          place_in_warehouse = aggr.place_in_warehouse;
        } else {
          place_in_warehouse = '';
        }
      } else {
        place_in_warehouse = '';
      }

      return place_in_warehouse;
    } catch (e) {
      console.error('getCell error', e);
    }
  };
  // ai21
  ai21 = async code => {
    try {
      // const _1 = /01\d{14}21/.test(code);
      // const _2 = //.test(code);
      if (
        /01\d{14}21/.test(code) &&
        (//.test(code) || //.test(state_aggregation.tail))
      ) {
        const _ai21 = code.replace(/01\d{14}21/, '').replace(/.*/, '');
        return _ai21;
      } else {
        return '';
      }
    } catch (e) {
      console.error(e);
    }
  };

  writeVariable = async (lvl, code) => {
    this.getAllVariable();
    this.initTemplateVariables();
    try {
      await this.applyVariable(
        'sscc',
        state_aggregation.reg_x_sscc20.test(code)
          ? code.replace(/^00/, '')
          : code,
      );
      await this.applyVariable(
        'pack_name',
        state_aggregation.structure_list_aggregation[lvl].name,
      );
      await this.applyVariable(
        'taskid',
        state_aggregation.aggregationCollection.task,
      );
      await this.applyVariable(
        'mandate',
        String(
          new Date(
            state_aggregation.aggregationCollection.mandate,
          ).toLocaleDateString(),
        ),
      );
      await this.applyVariable(
        'smandate',
        this.createSDate(state_aggregation.aggregationCollection.mandate),
      );
      await this.applyVariable(
        'product_name',
        state_aggregation.aggregationCollection.product_name,
      );
      await this.applyVariable('lifetime', () => {
        const l_Time = this.lifeTime();
        return this.toLocaleDateFormat(l_Time);
      });
      await this.applyVariable('slifetime', () => {
        const l_Time = this.lifeTime();
        return this.createSDate(l_Time);
      });
      await this.applyVariable('expdate_17', () => {
        const l_Time = this.lifeTime();
        return this.convertorGGMMDD(l_Time);
      });
      await this.applyVariable('slifetime_mmddyy', () => {
        const l_Time = this.lifeTime();
        return this.convertorMMDDGG(l_Time);
      });
      await this.applyVariable('expdate_yyyymm', () => {
        const l_Time = this.lifeTime();
        return this.convertorDateYYYYMM(l_Time);
      });
      await this.applyVariable('expdate_mm_dot_yyyy', () => {
        const l_Time = this.lifeTime();
        return this.convertorDateDotMmGggg(l_Time);
      });
      await this.applyVariable('mandate_mm_dot_yyyy', () =>
        this.convertorDateDotMmGggg(
          state_aggregation.aggregationCollection.mandate,
        ),
      );
      await this.applyVariable('mandate_mmdd', () =>
        this.convertorMMDD(state_aggregation.aggregationCollection.mandate),
      );
      await this.applyVariable('smandate_mmddyy', () =>
        this.convertorMMDDGG(state_aggregation.aggregationCollection.mandate),
      );
      await this.applyVariable('mandate_dot_mmdd', () =>
        this.convertorDateDotMmGggg(
          state_aggregation.aggregationCollection.mandate,
        ),
      );
      await this.applyVariable(
        'serial',
        state_aggregation.aggregationCollection.assortment_number,
      );
      await this.applyVariable('expdate_month_name_yyyy', () => {
        const l_Time = this.lifeTime();
        return this.convertorMountNameGG(l_Time);
      });
      await this.applyVariable('mandate_month_name_yyyy', () =>
        this.convertorMountNameGG(
          state_aggregation.aggregationCollection.mandate,
        ),
      );
      await this.applyVariable(
        'shift',
        state_aggregation.aggregationCollection.shift_number,
      );
      await this.applyVariable(
        'batch',
        state_aggregation.aggregationCollection.stock_number,
      );
      await this.applyVariable(
        'boil',
        state_aggregation.aggregationCollection.boiler_number,
      );
      await this.applyVariable('factory', () =>
        this.factoryID(state_aggregation.aggregationCollection.factory),
      );
      await this.applyVariable(
        'gtin',
        state_aggregation.aggregationCollection.gtin,
      );
      await this.getProduct();
      await this.applyVariable(
        'additional_text',
        state_aggregation.aggregationCollection.additional_text,
      );
      await this.applyVariable('weight', () => this.getWeight(lvl, code));
      await this.applyVariable('weight_g', () =>
        this.getWeightGramm(lvl, code),
      );
      await this.applyVariable(
        'aggregate_size',
        state_aggregation.structure_list_aggregation[lvl].size,
      );
      await this.applyVariable('package_size', () =>
        state_aggregation.type_aggretion === 'serialization' && lvl === 1
          ? state_aggregation.aggregationCollection.groupParent.length
          : state_aggregation.aggregationCollection.group.length,
      );
      await this.applyVariable('package_size_units', () => this.allUnits(lvl));
      await this.applyVariable('ean13', () =>
        this.generatorEAN13('22', 5, 5, lvl, code),
      );
      await this.applyVariable('ean13_2', () =>
        this.generatorEAN13('2', 6, 5, lvl, code),
      );
      await this.applyVariable('ean13_3', () =>
        this.generatorEAN13('23', 6, 4, lvl, code),
      );
      await this.applyVariable('mandate_11', () =>
        this.convertorGGMMDD(
          String(state_aggregation.aggregationCollection.mandate),
        ).replace(/\./gm, ''),
      );
      await this.applyVariable('weight_3103', () =>
        this.getWeightLiderZero(6, lvl, code),
      );
      await this.applyVariable('weight_04', () =>
        this.getWeightLiderZero(4, lvl, code),
      );
      await this.applyVariable('weight_05', () =>
        this.getWeightLiderZero(5, lvl, code),
      );
      await this.applyVariable(
        'ean13barcode',
        state_aggregation.aggregationCollection.ean13barcode,
      );
      await this.applyVariable(
        'pack_ean13barcode',
        state_aggregation.aggregationCollection.pack_ean13barcode,
      );
      await this.applyVariable('batch_10', () =>
        state_aggregation.aggregationCollection.stock_number !== null
          ? state_aggregation.aggregationCollection.stock_number.padStart(
              10,
              '0',
            )
          : '',
      );
      await this.applyVariable('boil_10', () =>
        state_aggregation.aggregationCollection.boiler_number !== null
          ? state_aggregation.aggregationCollection.boiler_number.padStart(
              10,
              '0',
            )
          : '',
      );
      await this.applyVariable('pack_gtin', () =>
        this.getDimensions(lvl).gtin !== null
          ? this.getDimensions(lvl).gtin
          : '',
      );
      await this.applyVariable('counter', () => this.getCount(lvl, code));
      await this.applyVariable('count', () => this.getCount(lvl, code));
      await this.applyVariable(
        'sizing_s',
        state_aggregation.aggregationCollection.beer_volume_ml,
      );
      await this.applyVariable(
        'sizing_l',
        state_aggregation.aggregationCollection.beer_volume_ml / 1000,
      );
      await this.applyVariable('cell', () => this.getCell(code));
      await this.applyVariable('gs', `\u001d`);
      await this.applyVariable('ai21', () => this.ai21(code));
      await this.applyVariable('len_barcode', () => code.length);
      if (this.checkLifeVariable('barcode')) {
        const BuTsplGsReG = /BARCODE.*{barcode}/;
        const BuReG = /BU.*{barcode}/;
        let barcode = code;
        const BuStringBarcodeGodex = BuReG.test(
          state_aggregation.aggregationCollection.printing_date.template_str
            .template,
        );
        const BuStringBarcodeTSPL = BuTsplGsReG.test(
          state_aggregation.aggregationCollection.printing_date.template_str
            .template,
        );
        if (state_aggregation.reprint) {
          if (BuStringBarcodeGodex) {
            state_debug.addRowDebugAction(
              `Код агрегата. Символ gs изменён на &G`,
              ``,
              tasksGreen,
            );
          }
          if (BuStringBarcodeTSPL) {
            state_debug.addRowDebugAction(
              `Код агрегата. Символ gs изменён на !102`,
              ``,
              tasksGreen,
            );
          }
        }
        const checkSSCCBarcode = barcodeValue => {
          if (!barcodeValue) return;
          return barcodeValue.match(state_aggregation.reg_x_sscc18)
            ? `00${barcodeValue}`
            : barcodeValue;
        };

        if (!state_aggregation.reprint) {
          if (!state_aggregation.kigu) {
            this.checkVariable('barcode', checkSSCCBarcode(barcode));
          } else {
            this.checkVariable('barcode', barcode);
          }
        } else if (state_aggregation.reprint && !state_scan_code.this_lvl) {
          this.checkVariable(
            'barcode',
            `${checkSSCCBarcode(barcode)}${
              state_aggregation.tail !== null &&
              state_aggregation.tail.replace(/\u001d/g, '') !== 'null' &&
              state_aggregation.tail !== '\u001dnull'
                ? state_aggregation.tail
                : ''
            }`,
          );
        } else if (state_aggregation.reprint && state_scan_code.this_lvl) {
          this.checkVariable(
            'barcode',
            state_aggregation.reg_x_sscc18.test(barcode)
              ? checkSSCCBarcode(barcode)
              : state_scan_code.scan_dm.replace(/null$/, ''),
          );
        }
        this.markVariableProcessed('barcode');
      }
      await this.applyVariable('brutto_weight_g', () =>
        this.getBruttoWeightGramm(code),
      );
      await this.applyVariable(
        'brutto_weight_kg',
        async () => (await this.getBruttoWeightGramm(code)) / 1000,
      );
      await this.applyVariable(
        'line_name',
        state_aggregation.aggregationCollection.line_name,
      );

      return this.notifyUnknownVariables();
    } catch (e) {
      console.error(
        'Переменные печати: ошибка записи переменных',
        e?.message ?? e,
      );
      state_debug.addRowDebugAction(`writeVariable`, `${e}`, error);
      return false;
    }
  };
}

export default new stateVariable();
