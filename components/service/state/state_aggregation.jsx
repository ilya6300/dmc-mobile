import {makeAutoObservable} from 'mobx';
import apiRequest from '../api/api.request';
import state from './state';
import async_state from './async_state';
import state_variable from './state_variable';

class StateAggregation {
  constructor() {
    makeAutoObservable(this);
  }

  agregationLoading = false;
  auto_flag_aggregation = false;
  aggregation_counter = 0;
  type_aggretion = '';
  aggr_dm_status = true;
  tasks = null;

  aggregationCollection = {
    aggr_gtin: '',
    aggr_dm: '',
    gtin: '',
    pack_name: '',
    amount: 0,
    level: 0,
    task: 0,
    size: 0,
    line: null,
    template: null,
    group: [],
    complete_size_aggregat: 0,
    aggregation_components: null,
    printing_date: null,
  };

  setTypeAggregation = type => {
    this.type_aggretion = type;
  };

  resetaggregationCollection = () => {
    this.aggregationCollection = {
      aggr_gtin: '',
      aggr_dm: '',
      gtin: '',
      pack_name: '',
      amount: 0,
      level: 0,
      task: 0,
      size: 0,
      line: null,
      template: null,
      group: [],
      complete_size_aggregat: 0,
      aggregation_components: null,
      printing_date: null,
    };
  };

  structure_list_aggregation = [];
  modal_printer_flag = false;

  resetStructurListAggr = () => {
    this.structure_list_aggregation = [];
  };

  updateStructureListAggr = obj => {
    // console.log('1', obj);
    this.structure_list_aggregation = [...this.structure_list_aggregation, obj];
  };

  setModalPrinterFlag = boolean => {
    this.modal_printer_flag = boolean;
  };

  setCompleteSizeAggregation = async () => {
    this.aggregationCollection.complete_size_aggregat =
      this.aggregationCollection.complete_size_aggregat + 1;
    // await apiRequest.upDateAggregationID(this.aggregationCollection.aggr_dm, {
    //   number_in_task: this.aggregationCollection.complete_size_aggregat,
    // });
  };

  resetCountAggr = () => {
    this.aggregation_counter = 0;
  };

  clearGroupAggregation = () => {
    this.aggregationCollection.group = [];
  };

  filterActiveGroupAggregation = () => {
    this.aggregationCollection.group = this.aggregationCollection.group.filter(
      dm => dm.check,
    );
    console.log(
      'this.aggregationCollection.group',
      this.aggregationCollection.group,
    );
  };

  incrementCountAggr = async () => {
    return (this.aggregation_counter = this.aggregation_counter + 1);
  };

  editDMGroup = async dm_id => {
    const dmID = this.aggregationCollection.group.find(
      dm => dm.dm === dm_id.dm,
    );
    if (dmID) {
      this.aggregation_counter = this.aggregation_counter + 1;
      dmID.check = true;
    }
  };

  addDMGroup = async el => {
    // console.log('el ======>', el);
    this.aggregation_counter = this.aggregation_counter + 1;
    this.aggregationCollection.group = [
      ...this.aggregationCollection.group,
      el,
    ];
  };

  getDimensions = async task => {
    this.resetStructurListAggr();
    for (let key in task.dimensions) {
      console.log('key item', task.dimensions[key], key);
      this.updateStructureListAggr({
        level: key,
        name: task.dimensions[key].name,
        template: task.dimensions[key].template,
      });
    }
  };

  getInfoThisAggregate = async taskID => {
    try {
      const resTask = await apiRequest.getTask(taskID);
      console.log('resTaskresTaskresTaskresTask', resTask);
      const resSize = await apiRequest.getAllTasksCreateAggregate(
        `?size=1&number=0&tasks=${encodeURIComponent(taskID)}`,
      );
      this.tasks = resTask;
      this.aggregationCollection.gtin = resTask.product.gtin;
      this.aggregationCollection.amount = resTask.amount;
      this.aggregationCollection.line = resTask.line.id;
      this.aggregationCollection.mandate = resTask.mandate;
      this.aggregationCollection.product_name = resTask.product.name;
      this.aggregationCollection.lifetime = resTask.product.lifetime;
      this.aggregationCollection.lifetime_unit = resTask.product.lifetime_unit;
      this.aggregationCollection.assortment_number =
        resTask.product.assortment_number;
      this.aggregationCollection.shift_number = resTask.shift_number;
      this.aggregationCollection.stock_number = resTask.stock_number;
      this.aggregationCollection.boiler_number = resTask.boiler_number;
      this.aggregationCollection.factory = resTask.product.factory_number_id;
      this.aggregationCollection.product = resTask.product.short_name;
      this.aggregationCollection.additional_text =
        resTask.product.additional_text;
      this.aggregationCollection.ean13barcode =
        resTask.product.barcode !== '' || resTask.product.barcode !== null
          ? resTask.product.barcode
          : resTask.product.gtin.replace(/^0/, '');
      this.aggregationCollection.dimensions = resTask.dimensions;
      this.aggregationCollection.beer_volume_ml =
        resTask.product.beer_volume_ml;
      if (
        resSize[0].dimensions[`${this.aggregationCollection.level}`] ===
        undefined
      ) {
        state.visibleMessageServer(
          true,
          'Это последний уровень агегации, последующая сборка невозожна.',
        );
        return null;
      }
      this.aggregationCollection.pack_name =
        resSize[0].dimensions[`${this.aggregationCollection.level}`].name;
      if (resSize.length === 0) {
        return null;
      }
      for (let key in resSize[0].dimensions) {
        if (resSize[0].dimensions.hasOwnProperty(key)) {
          console.log('resSize[0].dimensions[key]', resSize[0].dimensions[key]);
          if (Number(key) === this.aggregationCollection.level) {
            this.aggregationCollection.size = resSize[0].dimensions[key].size;
          }
        }
      }
      this.aggregationCollection.size =
        resSize[0].dimensions[this.aggregationCollection.level].size;
      this.agregationLoading = true;
      // console.log(
      //   'this.aggregationCollection.size',
      //   this.aggregationCollection.size,
      // );
      console.log(
        this.aggregationCollection.level,
        'aggregationCollection.level =INFO==>',
      );
      return this.aggregationCollection.group;
    } catch (e) {
      console.error(e);
    } finally {
      state.setLoadingPage(true);
    }
  };

  createListAgrehate = async (agrid, autoAdd) => {
    // this.aggregationCollection.group = [];
    console.log('agrid');
    this.resetCountAggr();
    this.agregationLoading = false;
    this.resetaggregationCollection();
    try {
      const resLevel = await apiRequest.getAggregateLevel(agrid);
      console.log(' ===== resLevel =====', resLevel);
      if (resLevel === null) {
        return null;
      }
      if (
        this.type_aggretion !== 'new' &&
        this.type_aggretion !== 'serialization'
      ) {
        if (resLevel.unit_id === undefined) {
          console.log('log1');
          this.aggregationCollection.level = 0;
        } else {
          this.aggregationCollection.level = resLevel.level;
          this.aggregationCollection.aggr_gtin = resLevel.unit_id;
          console.log('log1', resLevel.level);
        }
      } else if (
        this.type_aggretion === 'serialization' ||
        this.type_aggretion === 'new'
      ) {
        if (resLevel.unit_id === undefined) {
          this.aggregationCollection.level = 0;
          if (resLevel.aggregate !== null) {
            state.visibleMessageServer(true, 'КМ уже находится в агрегате.');
            return null;
          }
        } else {
          this.aggregationCollection.level = resLevel.level + 1;
        }
      }

      // this.aggregationCollection.level = resLevel.level; // Нельзя из за сериализации
      this.aggregationCollection.task = resLevel.taskid;
      if (this.type_aggretion !== 'new') {
        const res = await apiRequest.getAggregateList(agrid);
        if (res.length !== 0) {
          res.forEach(a => {
            this.aggregationCollection.group = [
              ...this.aggregationCollection.group,
              {dm: a.dm, check: false},
            ];
          });
          console.log('getAggregateList', res);
          this.aggregationCollection.gtin = res[0].gtin;
        } else {
          const aggr_res = await apiRequest.getAllAggregates(agrid);
          aggr_res.forEach(a => {
            this.aggregationCollection.group = [
              ...this.aggregationCollection.group,
              {dm: a.unit_id, check: false},
            ];
          });
        }
        this.auto_flag_aggregation = false;
      } else {
        if (resLevel.dm !== undefined) {
          this.aggregationCollection.group = [
            ...this.aggregationCollection.group,
            {dm: resLevel.dm, check: true},
          ];
          // } else if (autoAdd === true) {
          //   console.log('createListAgrehate 15');

          //   await this.addDMGroup(agrid);
        } else {
          this.aggregationCollection.group = [
            ...this.aggregationCollection.group,
            {dm: resLevel.unit_id, check: true},
          ];
        }

        this.auto_flag_aggregation = true;
        console.log(
          this.aggregationCollection.level,
          'aggregationCollection.level ===>',
        );
      }
      return this.getInfoThisAggregate(this.aggregationCollection.task);
    } catch (e) {
      console.error('eeeee resLevel', e);
    }
  };

  getTemplate = async () => {
    try {
      const templateProduction = await apiRequest.getGtin(
        this.aggregationCollection.gtin,
      );
      console.log('templateProduction', templateProduction);
      return templateProduction.template_id;
    } catch (e) {
      console.error(e);
    }
  };

  getLine = async reprinting => {
    const line = await apiRequest.getLine(this.aggregationCollection.line);
    console.log(
      ' * * * * *222* * * * line * * * * * * * * * * *',
      line,
      this.aggregationCollection.level,
    );
    let lineID;
    lineID = line.aggregation_levels.find(
      l => l.level === this.aggregationCollection.level,
    );
    if (lineID === undefined) {
      console.log(11111);
      let count_lvl = this.aggregationCollection.level;
      while (lineID === undefined) {
        lineID = line.aggregation_levels.find(l => l.level === count_lvl);
        count_lvl = count_lvl - 1;
      }
    }
    console.log(
      ' * * * * * * 111 * * * * lineID * * * * * * * * * * *',
      lineID,
    );
    if (lineID) {
      let lang_printer = '';
      this.aggregationCollection.aggregation_components = lineID;
      let printer = null;
      if (!reprinting) {
        printer = lineID.printers[0];
      } else {
        console.log(
          ' ==== async_state.printer_reprinting ====',
          JSON.parse(async_state.printer_reprinting),
        );
        printer = JSON.parse(async_state.printer_reprinting);
        // this.aggregationCollection.printing_date.setting_printer.host =
        //   printer.host;
      }

      console.log(
        '<========= printer line ======>',
        printer,
        lineID.template.template,
      );
      let template;
      const resTemplate = await this.getTemplate();
      if (
        printer.type !== 0 &&
        printer.type !== 4 &&
        printer.type !== 8 &&
        printer.type !== 9
      ) {
        return state.visibleMessageServer(
          true,
          'Работа с данным принтером не поддерживается. В текущей версии реализована работа с TSC (tspl) и Godex (ezpl)',
        );
      } else if (printer.type === 4 || printer.type === 8) {
        lang_printer = 'tspl';
      } else if (printer.type === 0 || printer.type === 9) {
        lang_printer = 'ezpl';
      }
      if (resTemplate === null || resTemplate === undefined) {
        const templateDimensionsID = this.structure_list_aggregation.find(
          d => Number(d.level) === Number(this.aggregationCollection.level),
        );
        console.log(
          'templateDimensionsID templateDimensionsID',
          templateDimensionsID,
        );
        let templateDimensions;
        if (
          templateDimensionsID &&
          templateDimensionsID.template.template !== ''
        ) {
          templateDimensions = templateDimensionsID.template.template;
          console.log(' ==== templateDimensions == 1 ==', templateDimensions);
          if (templateDimensions !== '') {
            console.log(' ==== templateDimensions == 2 ==', templateDimensions);
            template = templateDimensionsID.template.template;
          }
        } else {
          const regIdLbEditor = /labeleditor_/;
          if (regIdLbEditor.test(lineID.template.template)) {
            const regID = lineID.template.template.match(/\d*$/);
            console.log(
              'labeleditor_labeleditor_ labeleditor_, regID',
              Number(regID),
            );
            const stringCodeTemplate = await apiRequest.getCodeTemplate(
              Number(regID),
              printer,
              lang_printer,
            );
            template = stringCodeTemplate;
            console.log('stringCodeTemplate', stringCodeTemplate);
          } else {
            template = lineID.template.template;
          }
        }
        // Проверка на шаблон версии редактора этикеток labeleditor_
      }

      console.log('= = = =  = = = = lineID = = = = = = = = = = =', lineID);
      this.aggregationCollection.printing_date = {
        template_str: {
          template: template,
          variable: {},
        },
        setting_printer: {
          host: printer.ip !== undefined ? printer.ip : printer.host,
          port: 9100,
          type_printer: lang_printer,
          number_labels: 1,
          printer_resolution: 300,
        },
      };
      console.log('  $$$$$$$$$$ $$$$$$$$$$$$$', this.tasks, '$$$$$$$$$$$$$$');
      const gtin0Line = this.tasks.dimensions['0'].gtin;
      const regGtin = /^0\d{13}/;
      const kigu = regGtin.test(gtin0Line);
      console.log('&&&&&&&==&&&&', kigu, gtin0Line, this.tasks.dimensions);
      if (
        lineID.generator_type === 0 &&
        kigu &&
        this.aggregationCollection.level === 0
      ) {
        return 9;
      } else {
        return lineID.generator_type;
      }
    }
  };

  printCodeAggregation = async () => {
    try {
      state.setPrintingInProgress(true);
      const line = await this.getLine();
      if (line === 0) {
        console.log('dmc');
        // console.log('codegen/dmc');
        this.aggregationCollection.aggr_dm = await apiRequest.codegenAggrDmc();
      } else if (line === 2) {
        console.log('sscc');
        this.aggregationCollection.aggr_dm = await apiRequest.codegenAggrSscc();
        // console.log('codegen/sscc');
      } else if (line === 9) {
        console.log('kigu');
        this.aggregationCollection.aggr_dm = await apiRequest.codegenAggrKigu();
      }
      console.log(
        'this.aggregationCollesdsdction.printing_date',
        this.aggregationCollection.printing_date,
      );
      await state_variable.writeVariable();
      await apiRequest.tsdPrinting(this.aggregationCollection.printing_date);
    } catch (e) {
      console.error(e);
    } finally {
      if (async_state.control_print_aggregation) {
        console.log('Контролирую печать кода');
        this.setModalPrinterFlag(true);
      } else {
        this.nextAggregation();
        console.log('Печать кода');
      }
      this.setCompleteSizeAggregation();
      this.resetCountAggr();
      state.setScanAllowed(true);
    }
  };

  rePrinting = async dm_id => {
    state.setPrintingInProgress(true);
    try {
      state.setRePrinting(true);
      await this.createListAgrehate(dm_id, true);
      this.aggregationCollection.aggr_dm = dm_id;
      setTimeout(async () => {
        await this.getLine(true);
        console.log(
          'this.aggregationCollection.printing_date',
          this.aggregationCollection.printing_date,
        );
        await state_variable.writeVariable();
        // const printerState = JSON.parse(async_state.printer_reprinting);
        // let lang_printer = '';
        // if (
        //   printerState.type !== 0 &&
        //   printerState.type !== 4 &&
        //   printerState.type !== 8 &&
        //   printerState.type !== 9
        // ) {
        //   return state.visibleMessageServer(
        //     true,
        //     'Работа с данным принтером не поддерживается. В текущей версии реализована работа с TSC (tspl) и Godex (ezpl)',
        //   );
        // } else if (printerState.type === 4 || printerState.type === 8) {
        //   lang_printer = 'tspl';
        // } else if (printerState.type === 0 || printerState.type === 9) {
        //   lang_printer = 'ezpl';
        // }
        // this.aggregationCollection.printing_date.setting_printer.type_printer =
        //   lang_printer;
        // this.aggregationCollection.printing_date.setting_printer.host =
        //   printerState.host;
        // this.aggregationCollection.printing_date.setting_printer.port =
        //   printerState.port;
        // this.aggregationCollection.printing_date.setting_printer.dpi =
        //   printerState.dpi;
        // console.log(
        //   '==== ===== ====> ',
        //   this.aggregationCollection.printing_date,
        // );
        await apiRequest.tsdPrinting(this.aggregationCollection.printing_date);
      }, 1000);
    } catch (e) {
      console.error(e);
    } finally {
      state.setRePrinting(false);
    }
  };

  nextAggregation = async () => {
    try {
      await apiRequest.postAggregation();
      await apiRequest.buildAggregate(
        this.aggregationCollection.group,
        this.aggregationCollection.aggr_dm.replace(/(93.*)|(91.*)|(93.*)/g, ''),
      );
      this.resetCountAggr();
      this.clearGroupAggregation();
    } catch (e) {
      console.error(e);
    }
  };
}

export default new StateAggregation();
