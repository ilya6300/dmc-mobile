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

  toLocaleDateFormat = date => {
    const formatDate = new Date(date);
    return formatDate.toLocaleDateString();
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

  writeVariable = async (lvl, code) => {
    this.getAllVariable();
    try {
      // Сокращает год до 2х знаков
      const createSDate = date => {
        const d = new Date(date).toLocaleDateString();
        const end_d = String(d.match(/\d\d$/));
        const sd = d.replace(/\d\d\d\d$/, end_d);
        return sd;
      };
      // ММДД
      const convertorMMDD = date => {
        const d = new Date(date);
        const dString = d.toLocaleDateString().replace(/\.|.{4}$/gm, '');
        const dd = String(dString.match(/^.{2}/gm));
        const mm = String(dString.match(/.{2}$/gm));
        const mmdd = mm + dd;
        return mmdd;
      };
      // ГГММДД
      const convertorGGMMDD = date => {
        const d = new Date(date);
        const y = String(d.getFullYear()).slice(2);
        const m = (d.getMonth() + 1).toString().padStart(2, '0');
        const day = d.getDate().toString().padStart(2, '0');
        const createStringDate = `${y}${m}${day}`;
        return createStringDate;
      };
      // ММ.ДД.ГГ
      const convertorMMDDGG = date => {
        const d = new Date(date);
        const y = String(d.getFullYear()).slice(2);
        const m = (d.getMonth() + 1).toString().padStart(2, '0');
        const day = d.getDate().toString().padStart(2, '0');
        const createStringDate = `${m}.${day}.${y}`;
        return createStringDate;
      };
      //mandate_dot_mmdd
      const convertorMandateDotMmDd = date => {
        const d = new Date(date);
        const m = (d.getMonth() + 1).toString().padStart(2, '0');
        const day = d.getDate().toString().padStart(2, '0');
        const createStringDate = `${m}.${day}`;
        return createStringDate;
      };

      const convertorDateDotMmGggg = date => {
        const d = new Date(date);
        const y = String(d.getFullYear());
        const m = (d.getMonth() + 1).toString().padStart(2, '0');
        const createStringDate = `${m}.${y}`;
        return createStringDate;
      };

      const convertorDateYYYYMM = date => {
        // Скрок годности в yyyy-mm
        const d = new Date(date);
        const y = String(d.getFullYear());
        const m = (d.getMonth() + 1).toString().padStart(2, '0');
        const createStringDate = `${y}-${m}`;
        return createStringDate;
      };

      //expdate_month_name_yyyy mandate_month_name_yyyy
      const convertorMountNameGG = date => {
        const d = new Date(date);
        const y = String(d.getFullYear()).slice(2);
        const m = state.list_months[d.getMonth()];
        const createStringDate = `${m} ${y}`;
        return createStringDate;
      };

      // Расчитываем срок годности
      const lifeTime = () => {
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
      const factoryID = async factory_id => {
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
      const getProduct = async () => {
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
        });
        if (this.checkLifeVariable('product')) {
          this.checkVariable(
            'product',
            state_aggregation.aggregationCollection.product,
          );
        }
      };
      // Вес

      const getWeight = async () => {
        try {
          let weight = 0;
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
                  return w?.weight;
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
          return weight / 1000;
        } catch (e) {
          console.error('getWeight', e);
          return 0;
        }
      };
      // Вес 3103
      const getWeightLiderZero = async len => {
        const weight = String((await getWeight()) * 1000);
        if (weight === 0) {
          return 0;
        }
        // lengthWeight = Math.round(weight).padStart(len, '0');
        lengthWeight = weight.padStart(len, '0');
        return lengthWeight;
      };
      // Вес в граммах
      const getWeightGramm = async () => {
        const weight = await getWeight();
        if (weight !== 0 && weight) {
          const gramm = Number(weight) * 1000;
          return gramm;
        } else {
          return '0';
        }
      };
      // EAN 13
      const generatorEAN13 = async (
        lead_count,
        assortment_number_count,
        weight_count,
      ) => {
        let weight_gramm = await getWeightGramm();
        console.log(
          '!ean13 weight_gramm',
          state_aggregation.aggregationCollection,
          weight_gramm,
          typeof weight_gramm,
          state_aggregation.structure_list_aggregation,
        );
        const assortment_number = String(
          state_aggregation.all_product.assortment_number || '0',
        );
        // если вес не найден считаем из карты
        if (weight_gramm == 0 || !weight_gramm || weight_gramm === null) {
          if (routing.pages.find(p => p.path === 'attachments' && p.active)) {
            weight_gramm =
              state_aggregation.aggregationCollection.beer_volume_ml;
          } else {
            for (
              let i = 0;
              i <= state_aggregation.aggregationCollection.level;
              i++
            ) {
              if (i === 0) {
                weight_gramm =
                  Number(weight_gramm) +
                  state_aggregation.aggregationCollection.dimensions[i].size *
                    state_aggregation.aggregationCollection.beer_volume_ml;
              } else {
                weight_gramm =
                  Number(weight_gramm) *
                  state_aggregation.aggregationCollection.dimensions[i].size;
              }
            }
          }
        }
        // Формируем первые 12 цифр
        const ean12 = (
          lead_count +
          assortment_number
            .slice(-assortment_number_count)
            .padStart(assortment_number_count, '0') +
          String(weight_gramm || 0).padStart(weight_count, '0')
        ).slice(0, 12); // Гарантируем, что их ровно 12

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

      //
      // Получить уровень агрегации
      const getDimensions = () => {
        return state_aggregation.structure_list_aggregation[lvl];
      };

      // Расчитать весс брутто с учётом веса паллета
      const getBruttoWeightGramm = async () => {
        // Если повтор печати
        console.log(
          '!state_aggregation.reprint 1',
          state_aggregation.reprint,
          code,
        );
        if (state_aggregation.reprint) {
          const _code = await apiRequest.getAggregationID(code);
          if (_code) {
            console.log('!state_aggregation.reprint 2', _code);
            return _code.weight + async_state.package_weight * 1000;
          }
          return;
        }
        // Берём значение веса в зависимости от версионности dmc сервера
        const package_weight_name =
          state.version_server < 10470000 ? 'width_mm' : 'package_weight';
        // Если не повтор печати
        if (state_aggregation.aggregationCollection.level !== 0) {
          const weight_count =
            state_aggregation.aggregationCollection.group.reduce(
              (acc, item) => acc + item.weight,
              0,
            );
          const childrenLevel =
            state_aggregation.aggregationCollection.level - 1;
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

      // Расчитать количество штучного количетсва в агрегате
      const allUnits = () => {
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
            if (
              state_aggregation.structure_list_aggregation.hasOwnProperty(key)
            ) {
              if (Number(key) === thisLevel) {
                if (upperLevel) {
                  count =
                    state_aggregation.type_aggretion === 'serialization' &&
                    lvl === 1
                      ? state_aggregation.aggregationCollection.groupParent
                          .length
                      : state_aggregation.aggregationCollection.group.length;
                  upperLevel = false;
                } else {
                  count =
                    count *
                    state_aggregation.structure_list_aggregation[key].size;
                }
              }
            }
          }
          thisLevel = thisLevel - 1;
        }

        return count;
      };

      const getCount = async () => {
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

          // return state_aggregation.structure_list_aggregation[lvl].verified;
        } else {
          return state_aggregation.structure_list_aggregation[lvl].verified + 1;
        }
      };

      //cell
      const getCell = async () => {
        try {
          const aggr = await apiRequest.getAggregationID(code);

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
      const ai21 = async () => {
        try {
          const _1 = /01\d{14}21/.test(code);
          const _2 = //.test(code);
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

      // sscc
      if (this.checkLifeVariable('sscc')) {
        this.checkVariable(
          'sscc',
          state_aggregation.reg_x_sscc20.test(code)
            ? code.replace(/^00/, '')
            : code,
        );
      }
      // pack_name
      if (this.checkLifeVariable('pack_name')) {
        this.checkVariable(
          'pack_name',
          state_aggregation.structure_list_aggregation[lvl].name,
        );
      }
      // taskid
      if (this.checkLifeVariable('taskid')) {
        this.checkVariable(
          'taskid',
          state_aggregation.aggregationCollection.task,
        );
      }

      // mandate
      if (this.checkLifeVariable('mandate')) {
        this.checkVariable(
          'mandate',
          String(
            new Date(
              state_aggregation.aggregationCollection.mandate,
            ).toLocaleDateString(),
          ),
        );
      }

      // smandate
      if (this.checkLifeVariable('smandate')) {
        this.checkVariable(
          'smandate',
          createSDate(state_aggregation.aggregationCollection.mandate),
        );
      }

      // product_name
      if (this.checkLifeVariable('product_name')) {
        this.checkVariable(
          'product_name',
          state_aggregation.aggregationCollection.product_name,
        );
      }

      // lifetime
      if (this.checkLifeVariable('lifetime')) {
        const l_Time = lifeTime();
        this.checkVariable('lifetime', this.toLocaleDateFormat(l_Time));
      }

      // slifetime
      if (this.checkLifeVariable('slifetime')) {
        const l_Time = lifeTime();
        this.checkVariable('slifetime', createSDate(l_Time));
      }

      // expdate_17
      if (this.checkLifeVariable('expdate_17')) {
        const l_Time = lifeTime();
        this.checkVariable('expdate_17', convertorGGMMDD(l_Time));
      }

      // slifetime_mmddyy
      if (this.checkLifeVariable('slifetime_mmddyy')) {
        const l_Time = lifeTime();
        this.checkVariable('slifetime_mmddyy', convertorMMDDGG(l_Time));
      }
      // expdate_yyyymm
      if (this.checkLifeVariable('expdate_yyyymm')) {
        const l_Time = lifeTime();
        this.checkVariable('expdate_yyyymm', convertorDateYYYYMM(l_Time));
      }
      // expdate_mm_dot_yyyy
      if (this.checkLifeVariable('expdate_mm_dot_yyyy')) {
        const l_Time = lifeTime();
        this.checkVariable(
          'expdate_mm_dot_yyyy',
          convertorDateDotMmGggg(l_Time),
        );
      }

      // mandate_mm_dot_yyyy
      if (this.checkLifeVariable('mandate_mm_dot_yyyy')) {
        this.checkVariable(
          'mandate_mm_dot_yyyy',
          convertorDateDotMmGggg(
            state_aggregation.aggregationCollection.mandate,
          ),
        );
      }

      // mandate_mmdd
      if (this.checkLifeVariable('mandate_mmdd')) {
        this.checkVariable(
          'mandate_mmdd',
          convertorMMDD(state_aggregation.aggregationCollection.mandate),
        );
      }

      // smandate_mmddyy
      if (this.checkLifeVariable('smandate_mmddyy')) {
        this.checkVariable(
          'smandate_mmddyy',
          convertorMMDDGG(state_aggregation.aggregationCollection.mandate),
        );
      }
      //mandate_dot_mmdd
      if (this.checkLifeVariable('mandate_dot_mmdd')) {
        this.checkVariable(
          'mandate_dot_mmdd',
          convertorDateDotMmGggg(
            state_aggregation.aggregationCollection.mandate,
          ),
        );
      }
      // assortment_number
      // if (this.checkLifeVariable('mandate_mmdd')) {}
      if (this.checkLifeVariable('serial')) {
        this.checkVariable(
          'serial',
          state_aggregation.aggregationCollection.assortment_number,
        );
      }
      // expdate_month_name_yyyy
      if (this.checkLifeVariable('expdate_month_name_yyyy')) {
        const l_Time = lifeTime();
        this.checkVariable(
          'expdate_month_name_yyyy',
          convertorMountNameGG(l_Time),
        );
      }

      // mandate_month_name_yyyy
      if (this.checkLifeVariable('mandate_month_name_yyyy')) {
        this.checkVariable(
          'mandate_month_name_yyyy',
          convertorMountNameGG(state_aggregation.aggregationCollection.mandate),
        );
      }
      // shift
      if (this.checkLifeVariable('shift')) {
        this.checkVariable(
          'shift',
          state_aggregation.aggregationCollection.shift_number,
        );
      }

      // batch
      if (this.checkLifeVariable('batch')) {
        this.checkVariable(
          'batch',
          state_aggregation.aggregationCollection.stock_number,
        );
      }

      // boil
      if (this.checkLifeVariable('boil')) {
        this.checkVariable(
          'boil',
          state_aggregation.aggregationCollection.boiler_number,
        );
      }

      // factory
      if (this.checkLifeVariable('factory')) {
        this.checkVariable(
          'factory',
          await factoryID(state_aggregation.aggregationCollection.factory),
        );
      }

      // gtin
      if (this.checkLifeVariable('gtin')) {
        this.checkVariable(
          'gtin',
          state_aggregation.aggregationCollection.gtin,
        );
      }

      // product
      // if (this.checkLifeVariable('product')) {
      getProduct();
      // }

      // additional_text
      if (this.checkLifeVariable('additional_text')) {
        this.checkVariable(
          'additional_text',
          state_aggregation.aggregationCollection.additional_text,
        );
      }

      // weight
      if (this.checkLifeVariable('weight')) {
        this.checkVariable('weight', await getWeight());
      }

      //gramm
      if (this.checkLifeVariable('weight_g')) {
        this.checkVariable('weight_g', await getWeightGramm());
      }

      //aggregate_size
      if (this.checkLifeVariable('aggregate_size')) {
        this.checkVariable(
          'aggregate_size',
          state_aggregation.structure_list_aggregation[lvl].size,
        );
      }

      //package_size
      if (this.checkLifeVariable('package_size')) {
        this.checkVariable(
          'package_size',
          state_aggregation.type_aggretion === 'serialization' && lvl === 1
            ? state_aggregation.aggregationCollection.groupParent.length
            : state_aggregation.aggregationCollection.group.length,
        );
      }

      //package_size_units
      if (this.checkLifeVariable('package_size_units')) {
        this.checkVariable('package_size_units', allUnits());
      }

      // ean13
      if (this.checkLifeVariable('ean13')) {
        this.checkVariable('ean13', await generatorEAN13('22', 5, 5));
      }
      if (this.checkLifeVariable('ean13_2')) {
        this.checkVariable('ean13_2', await generatorEAN13('2', 6, 5));
      }
      if (this.checkLifeVariable('ean13_3')) {
        this.checkVariable('ean13_3', await generatorEAN13('23', 6, 4));
      }

      // mandate_11
      if (this.checkLifeVariable('mandate_11')) {
        this.checkVariable(
          'mandate_11',
          convertorGGMMDD(
            String(state_aggregation.aggregationCollection.mandate),
          ).replace(/\./gm, ''),
        );
      }

      // weight_3103
      if (this.checkLifeVariable('weight_3103')) {
        this.checkVariable('weight_3103', await getWeightLiderZero(6));
      }

      // weight_04
      if (this.checkLifeVariable('weight_04')) {
        this.checkVariable('weight_04', await getWeightLiderZero(4));
      }

      // weight_05
      if (this.checkLifeVariable('weight_05')) {
        this.checkVariable('weight_05', await getWeightLiderZero(5));
      }

      // ean13barcode
      if (this.checkLifeVariable('ean13barcode')) {
        this.checkVariable(
          'ean13barcode',
          state_aggregation.aggregationCollection.ean13barcode,
        );
      }
      // pack_ean13barcode
      if (this.checkLifeVariable('pack_ean13barcode')) {
        this.checkVariable(
          'pack_ean13barcode',
          state_aggregation.aggregationCollection.pack_ean13barcode,
        );
      }
      // batch_10
      if (this.checkLifeVariable('batch_10')) {
        this.checkVariable(
          'batch_10',
          state_aggregation.aggregationCollection.stock_number !== null
            ? state_aggregation.aggregationCollection.stock_number.padStart(
                10,
                '0',
              )
            : '',
        );
      }

      // boil_10;
      if (this.checkLifeVariable('batch_10')) {
        this.checkVariable(
          'boil_10',
          state_aggregation.aggregationCollection.boiler_number !== null
            ? state_aggregation.aggregationCollection.boiler_number.padStart(
                10,
                '0',
              )
            : '',
        );
      }

      // pack_gtin
      if (this.checkLifeVariable('pack_gtin')) {
        this.checkVariable(
          'pack_gtin',
          getDimensions().gtin !== null ? getDimensions().gtin : '',
        );
      }

      // pack_name
      // this.checkVariable('name', getDimensions().name);
      // counter
      if (this.checkLifeVariable('counter')) {
        this.checkVariable('counter', await getCount());
      }

      // count
      if (this.checkLifeVariable('count')) {
        this.checkVariable('count', await getCount());
      }

      // sizing_s
      if (this.checkLifeVariable('sizing_s')) {
        this.checkVariable(
          'sizing_s',
          state_aggregation.aggregationCollection.beer_volume_ml,
        );
      }

      // sizing_l
      if (this.checkLifeVariable('sizing_l')) {
        this.checkVariable(
          'sizing_l',
          state_aggregation.aggregationCollection.beer_volume_ml / 1000,
        );
      }
      // cell
      if (this.checkLifeVariable('cell')) {
        this.checkVariable('cell', await getCell());
      }

      if (this.checkLifeVariable('gs')) {
        this.checkVariable('gs', ``);
      }
      // cell
      if (this.checkLifeVariable('ai21')) {
        this.checkVariable('ai21', await ai21()); // ai21
      }
      // barcode
      if (this.checkLifeVariable('barcode')) {
        const BuTsplGsReG = /BARCODE.*{barcode}/;
        // Беларусы godex
        const BuReG = /BU.*{barcode}/;
        let barcode = code;
        let gs = ``;
        const BuStringBarcodeGodex = BuReG.test(
          state_aggregation.aggregationCollection.printing_date.template_str
            .template,
        );
        // Беларусы tspl
        const BuStringBarcodeTSPL = BuTsplGsReG.test(
          state_aggregation.aggregationCollection.printing_date.template_str
            .template,
        );
        if (state_aggregation.reprint) {
          // Беларусы godex
          if (BuStringBarcodeGodex) {
            gs = '&G';
            state_debug.addRowDebugAction(
              `Код агрегата. Символ gs изменён на &G`,
              ``,
              tasksGreen,
            );
          }
          // Беларусы tspl
          if (BuStringBarcodeTSPL) {
            gs = '!102';
            state_debug.addRowDebugAction(
              `Код агрегата. Символ gs изменён на !102`,
              ``,
              tasksGreen,
            );
          }
        }
        const checkSSCCBarcode = barcode => {
          return barcode.match(state_aggregation.reg_x_sscc18)
            ? `00${barcode}`
            : barcode;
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
              state_aggregation.tail.replace(//gm, '') !== 'null' &&
              state_aggregation.tail !== 'null'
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
      }
      // brutto_weight_g
      if (this.checkLifeVariable('brutto_weight_g')) {
        this.checkVariable('brutto_weight_g', await getBruttoWeightGramm());
      }
      if (this.checkLifeVariable('brutto_weight_kg')) {
        this.checkVariable(
          'brutto_weight_kg',
          (await getBruttoWeightGramm()) / 1000,
        );
      }
      if (this.checkLifeVariable('line_name')) {
        console.log(
          '!state_aggregation.aggregationCollection.line_name',
          state_aggregation.aggregationCollection.line_name,
        );
        this.checkVariable(
          'line_name',
          state_aggregation.aggregationCollection.line_name,
        );
      }
    } catch (e) {
      console.error('writeVariable', e);
      state_debug.addRowDebugAction(`writeVariable`, `${e}`, error);
    } finally {
      return true;
    }
  };
}

export default new stateVariable();
