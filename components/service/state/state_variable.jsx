import {error, tasksGreen} from '../../../style/var_style';
import apiRequest from '../api/api.request';
import state_aggregation from './state_aggregation';
import state_debug from './state_debug';
import state_sets from './state_sets';

class stateVariable {
  checkLifeVariable = variable => {
    try {
      const template =
        state_aggregation.aggregationCollection.printing_date.template_str
          .template;
      const regString = new RegExp(`{${variable}}`);
      const varReal = template.match(regString);
      return varReal;
    } catch (e) {
      console.log('checkLifeVariable', `{${variable}}`, e);
    }
  };

  checkVariable = (variable, value) => {
    try {
      if (
        variable === undefined ||
        value === null ||
        value === undefined ||
        variable === null
      ) {
        return;
      } else {
        if (
          !this.checkLifeVariable(variable) &&
          this.checkLifeVariable(variable) === null
        ) {
          return;
        } else {
          console.log('====>', variable);
          state_aggregation.aggregationCollection.printing_date.template_str.variable[
            `${variable}`
          ] = value;
        }
      }
    } catch (e) {
      console.error(e);
      state_debug.addRowDebugAction(`Ошибка переменной ${variable}`, e, error);
    }
  };

  writeVariable = async () => {
    try {
      // Сокращает год до 2х знаков
      const createSDate = date => {
        const d = new Date(date).toLocaleDateString();
        const end_d = String(d.match(/20d\d/));
        const sd = d.replace(/20\d\d/, end_d);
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
        const m = d.getMonth();
        const day = d.getDate();
        const createStringDate = `${y}.${m}.${day}`;
        return createStringDate;
      };
      // Расчитываем срок годности
      const lifeTime = (mandate, value, unit) => {
        const m_date = new Date(mandate);
        if (unit === 'DAYS') {
          m_date.setDate(m_date.getDate() + value);
        } else if (unit === 'MONTHS') {
          m_date.setMonth(m_date.getMonth() + value);
        } else if (unit === 'YEARS') {
          m_date.setFullYear(m_date.getFullYear() + value);
        }
        return m_date.toLocaleDateString();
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
        if (state_aggregation.aggregationCollection.product === null) {
          return this.checkVariable('product', '');
        }
        this.checkVariable(
          'product',
          state_aggregation.aggregationCollection.product,
        );
        const stringProducs =
          state_aggregation.aggregationCollection.product.split(`\n`);
        let indx = 0;
        while (indx < 50) {
          if (indx + 1 <= stringProducs.length) {
            this.checkVariable(`product${indx}`, stringProducs[indx]);
            indx++;
          } else {
            indx = 51;
          }
        }
      };
      // Вес
      // const temp_data_dm = [
      //   {dm: '0103665585002299215<bcS(;p2HCui93dGVz3101150578'},
      //   {dm: '0103665585002299215<bcS(;p2HCui93dGVz3102150578'},
      //   {dm: '0103665585002299215<bcS(;p2HCui93dGVz310315078'},
      //   {dm: '0103665585002299215<bcS(;p2HCui93dGVz3104150f578'},
      //   {dm: '0103665585002299215<bcS(;p2HCui93dGVz05150578'},
      //   {dm: '0103665585002299215<bcS(;p2HCui93dGVz310378'},
      // ];
      const getWeight = async () => {
        let weight = 0;
        state_aggregation.aggregationCollection.group.forEach(dm => {
          const tail = String(dm.dm.match(/93.*310\d{7}$/));
          if (tail !== 'null') {
            const weight_dm_virgule = String(tail.match(/\d{7}$/));
            const weight_dm = String(weight_dm_virgule.match(/\d{6}$/));
            const virgule = String(weight_dm_virgule.match(/^\d/));
            const integer = weight_dm.slice(-virgule);
            const fractional = weight_dm.slice(0, 6 - virgule);
            const weight_unit = Number(integer + '.' + fractional);
            weight = weight + weight_unit;
          }
        });
        return String(weight).slice(0, 7);
      };
      // Вес 3103
      const getWeight3103 = async () => {
        state_aggregation.aggregationCollection.group.forEach(dm => {
          const tail = String(dm.dm.match(/3103\d*$/));
          const tailReplace = String(tail.replace(/^3103/g, ''));
          let lengthWeight;
          if (tailReplace !== null) {
            lengthWeight = tailReplace.padStart(6, '0');
          } else {
            lengthWeight = '';
          }

          return lengthWeight;
        });
      };
      // Вес в граммах
      const getWeightGramm = async () => {
        let weight = 0;
        state_aggregation.aggregationCollection.group.forEach(dm => {
          const tail = String(dm.dm.match(/93.*310\d{7}$/));
          if (tail !== 'null') {
            const weight_dm_virgule = String(tail.match(/\d{7}$/));
            const weight_dm = String(weight_dm_virgule.match(/\d{6}$/));
            const virgule = String(weight_dm_virgule.match(/^\d/));
            const zero = ''.padEnd(virgule, '0');
            const weight_gramm = weight_dm + zero;
            weight = weight + Number(weight_gramm);
          }
        });
        return weight;
      };
      // EAN 13
      const generatorEAN13 = async () => {
        const weight_gramm = await getWeightGramm();
        const ean13nocontroll =
          '22' + '12054064' + String(weight_gramm).slice(-5);
        const ean13nocontrollArray = ean13nocontroll.split('');
        let even = 0;
        let odd = 0;
        const calcEven = number => {
          even += Number(ean13nocontrollArray[number]);
        };
        const calcOdd = number => {
          odd += Number(ean13nocontrollArray[number]);
        };
        calcEven(3);
        calcEven(5);
        calcEven(7);
        calcEven(9);
        calcEven(11);
        calcEven(3);
        calcOdd(2);
        calcOdd(4);
        calcOdd(6);
        calcOdd(8);
        calcOdd(10);
        calcOdd(12);
        function MyRound10(val) {
          return Math.ceil(val / 10) * 10;
        }
        const control = MyRound10(odd + even * 3) - (odd + even * 3);
        const ean13controll = ean13nocontroll + control;
        return ean13controll;
      };
      //
      // Получить уровень агрегации
      const getDimensions = () => {
        const level = {
          gtin: '',
          name: '',
          size: null,
        };
        for (let key in state_aggregation.aggregationCollection.dimensions) {
          if (
            state_aggregation.aggregationCollection.dimensions.hasOwnProperty(
              key,
            )
          ) {
            if (Number(key) === state_aggregation.aggregationCollection.level) {
              level.gtin =
                state_aggregation.aggregationCollection.dimensions[key].gtin;
              level.name =
                state_aggregation.aggregationCollection.dimensions[key].name;
              level.size =
                state_aggregation.aggregationCollection.dimensions[key].size;
            }
          }
        }
        return level;
      };

      // Расчитать количество штучного количетсва в агрегате
      const allUnits = () => {
        let thisLevel;
        let count;
        let upperLevel = true;
        if (
          state_aggregation.type_aggretion === 'new' &&
          state_aggregation.type_aggretion === 'serialization'
        ) {
          thisLevel = state_aggregation.aggregationCollection.level - 1;
          count = state_aggregation.aggregation_counter;
        } else {
          thisLevel = state_aggregation.aggregationCollection.level;
          count = 1;
        }
        while (thisLevel >= 0) {
          for (let key in state_aggregation.aggregationCollection.dimensions) {
            if (
              state_aggregation.aggregationCollection.dimensions.hasOwnProperty(
                key,
              )
            ) {
              if (Number(key) === thisLevel) {
                if (upperLevel) {
                  count = state_aggregation.aggregationCollection.group.length;
                  upperLevel = false;
                } else {
                  count =
                    count *
                    state_aggregation.aggregationCollection.dimensions[key]
                      .size;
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
          const count = await apiRequest.getAggregationID(
            state_aggregation.aggregationCollection.aggr_dm,
          );
          if (
            count.number_in_task !== null ||
            count.number_in_task !== undefined
          ) {
            return count.number_in_task;
          } else {
            return '';
          }
        } else {
          return (
            state_aggregation.aggregationCollection.complete_size_aggregat + 1
          );
        }
      };
      // barcode
      if (this.checkLifeVariable('barcode')) {
        if (!state_aggregation.reprint) {
          this.checkVariable(
            'barcode',
            state_aggregation.aggregationCollection.aggr_dm.match(/^\d{18}$/gm)
              ? `00${state_aggregation.aggregationCollection.aggr_dm}`
              : state_aggregation.aggregationCollection.aggr_dm,
          );
        } else {
          if (!state_aggregation.kigu) {
            this.checkVariable(
              'barcode',
              state_aggregation.aggregationCollection.aggr_dm.match(
                /^\d{18}$/gm,
              )
                ? `00${state_aggregation.aggregationCollection.aggr_dm}`
                : state_aggregation.aggregationCollection.aggr_dm,
            );
          } else {
            this.checkVariable(
              'barcode',
              `${state_aggregation.aggregationCollection.aggr_dm}${state_aggregation.tail}`,
            );
          }
        }
        // if (!state_aggregation.reprint && !state_aggregation.kigu) {
        //   this.checkVariable(
        //     'barcode',
        //     state_aggregation.aggregationCollection.aggr_dm.match(/^\d{18}$/gm)
        //       ? `00${state_aggregation.aggregationCollection.aggr_dm}`
        //       : state_aggregation.aggregationCollection.aggr_dm,
        //   );
        // } else {
        //   this.checkVariable(
        //     'barcode',
        //     `${state_aggregation.aggregationCollection.aggr_dm}${state_aggregation.tail}`,
        //   );
        // }
      }
      // sscc
      if (this.checkLifeVariable('sscc')) {
        this.checkVariable(
          'sscc',
          state_aggregation.aggregationCollection.aggr_dm,
        );
      }
      // pack_name
      if (this.checkLifeVariable('pack_name')) {
        this.checkVariable(
          'pack_name',
          state_aggregation.aggregationCollection.pack_name,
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
        const l_Time = lifeTime(
          state_aggregation.aggregationCollection.mandate,
          state_aggregation.aggregationCollection.lifetime,
          state_aggregation.aggregationCollection.lifetime_unit,
        );
        this.checkVariable('lifetime', l_Time);
      }

      // slifetime
      if (this.checkLifeVariable('slifetime')) {
        this.checkVariable('slifetime', createSDate(l_Time));
      }

      // expdate_17
      if (this.checkLifeVariable('expdate_17')) {
        this.checkVariable('expdate_17', convertorGGMMDD(l_Time));
      }

      // mandate_mmdd
      if (this.checkLifeVariable('mandate_mmdd')) {
        this.checkVariable(
          'mandate_mmdd',
          convertorMMDD(state_aggregation.aggregationCollection.mandate),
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
          state_aggregation.aggregationCollection.size,
        );
      }

      //package_size
      if (this.checkLifeVariable('package_size')) {
        this.checkVariable(
          'package_size',
          state_aggregation.aggregationCollection.group.length,
        );
      }

      //package_size_units
      if (this.checkLifeVariable('package_size_units')) {
        this.checkVariable('package_size_units', allUnits());
      }

      // ean13
      if (this.checkLifeVariable('ean13')) {
        this.checkVariable('ean13', await generatorEAN13());
      }

      // mandate_11a
      if (this.checkLifeVariable('mandate_11a')) {
        this.checkVariable(
          'mandate_11a',
          convertorGGMMDD(state_aggregation.aggregationCollection.mandate),
        );
      }

      // weight_3103
      if (this.checkLifeVariable('weight_3103')) {
        this.checkVariable('weight_3103', await getWeight3103());
      }

      // ean13barcode
      if (this.checkLifeVariable('ean13barcode')) {
        this.checkVariable(
          'ean13barcode',
          state_aggregation.aggregationCollection.ean13barcode,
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
        this.checkVariable('pack_gtin', getDimensions().gtin);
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
    } catch (e) {
      console.error('writeVariable', e);
      state_debug.addRowDebugAction(`writeVariable`, `${e}`, error);
    }
  };
}

export default new stateVariable();
