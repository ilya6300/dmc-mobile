import apiRequest from '../api/api.request';
import state_aggregation from './state_aggregation';

class stateVariable {
  checkVariable = (variable, value) => {
    console.log(
      'checkVariable ===> ',
      variable,
      value,
      state_aggregation.aggregationCollection.printing_date.template_str
        .template,
    );
    const regString = new RegExp(`{${variable}}`);
    if (
      state_aggregation.aggregationCollection.printing_date.template_str.template.match(
        regString,
      )
    ) {
      state_aggregation.aggregationCollection.printing_date.template_str.variable[
        `${variable}`
      ] = value;
      return true;
    } else {
      return false;
    }
  };

  writeVariable = async () => {
    console.log(state_aggregation.aggregationCollection);
    // Сокращает год до 2х знаков
    const createSDate = date => {
      const d = new Date(date).toLocaleDateString();
      const end_d = String(d.match(/20d\d/));
      const sd = d.replace(/20\d\d/, end_d);
      return sd;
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
        console.log(dm.dm);
        const tail = String(dm.dm.match(/93.*310\d{7}$/));
        if (tail !== 'null') {
          const weight_dm_virgule = String(tail.match(/\d{7}$/));
          const weight_dm = String(weight_dm_virgule.match(/\d{6}$/));
          const virgule = String(weight_dm_virgule.match(/^\d/));
          const integer = weight_dm.slice(-virgule);
          const fractional = weight_dm.slice(0, 6 - virgule);
          const weight_unit = Number(integer + '.' + fractional);
          weight = weight + weight_unit;
          console.log(
            weight_dm,
            virgule,
            integer,
            fractional,
            weight_unit,
            typeof weight_unit,
          );
        }
      });
      console.log('вес', String(weight).slice(0, 7));
      return String(weight).slice(0, 7);
    };
    // Вес 3103
    const getWeight3103 = async () => {
      state_aggregation.aggregationCollection.group.forEach(dm => {
        const tail = String(dm.dm.match(/3103\d*$/));
        const tailReplace = String(tail.replace(/^3103/g, ''));
        const lengthWeight = tailReplace.padStart(6, '0');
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
          console.log(weight_dm, virgule, zero);
        }
      });
      console.log('вес граммы', weight);
      return weight;
    };
    // Количество штучной продукции в агрегате
    // const packageSizeUnits = async () => {
    // if (state_aggregation.aggregationCollection.level === 1) {

    // }
    // };
    // EAN 13
    const generatorEAN13 = async () => {
      const weight_gramm = await getWeightGramm();
      //   console.log('weight_gramm', String(weight_gramm).slice(-5));
      const ean13nocontroll =
        '22' +
        // state_aggregation.aggregationCollection.assortment_number.slice(-5)
        '12054064' +
        String(weight_gramm).slice(-5);
      const ean13nocontrollArray = ean13nocontroll.split('');
      console.log('ean13nocontroll', ean13nocontroll, ean13nocontrollArray);
      let even = 0;
      let odd = 0;
      const calcEven = number => {
        even += Number(ean13nocontrollArray[number]);
        console.log(number, ean13nocontrollArray[number]);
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
      console.log(
        odd,
        even,
        'сумма',
        MyRound10(odd + even * 3),
        odd + even * 3,
        control,
      );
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
          state_aggregation.aggregationCollection.dimensions.hasOwnProperty(key)
        ) {
          if (Number(key) === state_aggregation.aggregationCollection.level) {
            // console.log(
            //   state_aggregation.aggregationCollection.dimensions[key],
            // );
            level.gtin =
              state_aggregation.aggregationCollection.dimensions[key].gtin;
            level.name =
              state_aggregation.aggregationCollection.dimensions[key].name;
            level.size =
              state_aggregation.aggregationCollection.dimensions[key].size;
          }
        }
      }
      console.log(level);
      return level;
    };

    // Расчитать количество штучного количетсва в агрегате
    const allUnits = () => {
      let thisLevel;
      let count;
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

      console.log(
        'state_aggregation.aggregationCollection.dimensions',
        state_aggregation.aggregationCollection.dimensions,
        thisLevel,
        state_aggregation.aggregation_counter,
      );

      while (thisLevel >= 0) {
        for (let key in state_aggregation.aggregationCollection.dimensions) {
          if (
            state_aggregation.aggregationCollection.dimensions.hasOwnProperty(
              key,
            )
          ) {
            console.log(
              'resSize[0].dimensions[key]',
              state_aggregation.aggregationCollection.dimensions[key],
              key,
              Number(key),
              thisLevel,
            );
            if (Number(key) === thisLevel) {
              count =
                count *
                state_aggregation.aggregationCollection.dimensions[key].size;
            }
          }
        }
        thisLevel = thisLevel - 1;
      }

      return count;
    };

    const getCount = async () => {
      console.log('this.type_aggretdddion', state_aggregation.type_aggretion);
      if (
        state_aggregation.type_aggretion !== 'new' &&
        state_aggregation.type_aggretion !== 'serialization'
      ) {
        const count = await apiRequest.getAggregationID(
          state_aggregation.aggregationCollection.aggr_dm,
        );
        console.log('allunits ===', count.number_in_task);
        if (count.number_in_task !== null) {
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
    // console.log(
    //   state_aggregation.aggregationCollection.level,
    //   '===== > writeVariable =====>',
    // );
    // barcode
    this.checkVariable(
      'barcode',
      state_aggregation.aggregationCollection.aggr_dm,
    );
    // pack_name
    this.checkVariable(
      'pack_name',
      state_aggregation.aggregationCollection.pack_name,
    );
    // package_size
    // this.checkVariable('package_size', getDimensions().size);
    // mandate
    this.checkVariable(
      'mandate',
      String(
        new Date(
          state_aggregation.aggregationCollection.mandate,
        ).toLocaleDateString(),
      ),
    );
    // smandate
    this.checkVariable(
      'smandate',
      createSDate(state_aggregation.aggregationCollection.mandate),
    );
    // product_name
    this.checkVariable(
      'product_name',
      state_aggregation.aggregationCollection.product_name,
    );
    // lifetime
    const l_Time = lifeTime(
      state_aggregation.aggregationCollection.mandate,
      state_aggregation.aggregationCollection.lifetime,
      state_aggregation.aggregationCollection.lifetime_unit,
    );
    this.checkVariable('lifetime', l_Time);
    // slifetime
    this.checkVariable('slifetime', createSDate(l_Time));
    // expdate_17
    this.checkVariable('expdate_17', convertorGGMMDD(l_Time));
    // assortment_number
    this.checkVariable(
      'serial',
      state_aggregation.aggregationCollection.assortment_number,
    );
    // shift
    this.checkVariable(
      'shift',
      state_aggregation.aggregationCollection.shift_number,
    );
    // batch
    this.checkVariable(
      'batch',
      state_aggregation.aggregationCollection.stock_number,
    );
    // boil
    this.checkVariable(
      'boil',
      state_aggregation.aggregationCollection.boiler_number,
    );
    // factory
    this.checkVariable(
      'factory',
      await factoryID(state_aggregation.aggregationCollection.factory),
    );
    // gtin
    this.checkVariable('gtin', state_aggregation.aggregationCollection.gtin);
    // product
    getProduct();
    // additional_text
    this.checkVariable(
      'additional_text',
      state_aggregation.aggregationCollection.additional_text,
    );
    // weight
    this.checkVariable('weight', await getWeight());
    //gramm
    this.checkVariable('weight_g', await getWeightGramm());
    //aggregate_size
    this.checkVariable(
      'aggregate_size',
      state_aggregation.aggregationCollection.size,
    );
    //package_size
    this.checkVariable(
      'package_size',
      state_aggregation.aggregationCollection.group.length,
    );
    //package_size_units
    this.checkVariable('package_size_units', allUnits());
    // ean13
    this.checkVariable('ean13', await generatorEAN13());
    // mandate_11a
    this.checkVariable(
      'mandate_11a',
      convertorGGMMDD(state_aggregation.aggregationCollection.mandate),
    );
    // weight_3103
    this.checkVariable('weight_3103', await getWeight3103());
    // ean13barcode
    this.checkVariable(
      'ean13barcode',
      state_aggregation.aggregationCollection.ean13barcode,
    );
    // batch_10
    this.checkVariable(
      'batch_10',
      state_aggregation.aggregationCollection.stock_number.padStart(10, '0'),
    );
    // boil_10
    this.checkVariable(
      'boil_10',
      state_aggregation.aggregationCollection.boiler_number.padStart(10, '0'),
    );
    // pack_gtin
    this.checkVariable('pack_gtin', getDimensions().gtin);
    // pack_name
    // this.checkVariable('name', getDimensions().name);
    // counter
    this.checkVariable(
      'counter',
      state_aggregation.aggregationCollection.complete_size_aggregat + 1,
    );
    // count
    this.checkVariable('count', await getCount());
    // sizing_s
    this.checkVariable(
      'sizing_s',
      state_aggregation.aggregationCollection.beer_volume_ml,
    );
    // sizing_l
    this.checkVariable(
      'sizing_l',
      state_aggregation.aggregationCollection.beer_volume_ml / 1000,
    );
  };
}

export default new stateVariable();
