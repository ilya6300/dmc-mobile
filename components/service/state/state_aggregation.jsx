import {makeAutoObservable} from 'mobx';
import apiRequest from '../api/api.request';
import state from './state';
import async_state from './async_state';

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
    aggr_name: '',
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
      aggr_name: '',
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

  setCompleteSizeAggregation = () => {
    this.aggregationCollection.complete_size_aggregat =
      this.aggregationCollection.complete_size_aggregat + 1;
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
    this.aggregation_counter = this.aggregation_counter + 1;
    this.aggregationCollection.group = [
      ...this.aggregationCollection.group,
      el,
    ];
  };

  // setAggrDmSatus = bollean => {
  //   this.aggr_dm_status = bollean;
  // };

  getInfoThisAggregate = async taskID => {
    try {
      const resTask = await apiRequest.getTask(taskID);
      // console.log(9, resTask);
      this.tasks = resTask;
      this.aggregationCollection.gtin = resTask.product.gtin;
      this.aggregationCollection.amount = resTask.amount;
      this.aggregationCollection.line = resTask.line.id;
      // console.log(this.aggregationCollection.group);
      console.log('$$$$$$$$$$', resTask);

      const resSize = await apiRequest.getAllTasks(
        `?size=1&number=0&tasks=${taskID}`,
      );
      // console.log(
      //   'resSize[0].dimensions[`${this.aggregationCollection.level}`]',
      //   resSize[0].dimensions[`${this.aggregationCollection.level}`],
      // );
      if (
        resSize[0].dimensions[`${this.aggregationCollection.level}`] ===
        undefined
      ) {
        console.log(1);
        console.log('resSize[0]', resSize[0].dimensions);
        state.visibleMessageServer(
          true,
          'Это последний уровень агегации, последующая сборка невозожна.',
        );
        console.log(2);

        return null;
      }
      this.aggregationCollection.aggr_name =
        resSize[0].dimensions[`${this.aggregationCollection.level}`].name;
      if (resSize.length === 0) {
        console.log(3);

        return null;
      }
      for (let key in resSize[0].dimensions) {
        if (resSize[0].dimensions.hasOwnProperty(key)) {
          if (Number(key) === this.aggregationCollection.level) {
            this.aggregationCollection.size = resSize[0].dimensions[key].size;
          }
          console.log(4);
        }
      }
      this.aggregationCollection.size =
        resSize[0].dimensions[this.aggregationCollection.level].size;
      this.agregationLoading = true;
      console.log(10);

      return this.aggregationCollection.group;
    } catch (e) {
      console.error(e);
    } finally {
      state.setLoadingPage(true);
    }
  };

  createListAgrehate = async agrid => {
    // this.setAggrDmSatus(true);
    // console.log(agrid);
    this.resetCountAggr();
    this.agregationLoading = false;
    this.resetaggregationCollection();
    try {
      const resLevel = await apiRequest.getAggregateLevel(agrid);
      console.log(1);
      if (resLevel === null) {
        console.log(2);
        return null;
      }
      console.log(3);
      console.log(resLevel, '---------------');
      if (this.type_aggretion !== 'new') {
        if (resLevel.unit_id === undefined) {
          // console.log(
          //   'resLevel.unit_id',
          //   resLevel.unit_id,
          //   resLevel.unit_id === undefined,
          // );
          this.aggregationCollection.level = 0;
          // if (resLevel.aggregate !== null && this.type_aggretion === 'new') {
          //   state.visibleMessageServer(true, 'КМ уже находится в агрегате.');
          //   return null;
          // }
        }
        console.log(4);
        this.aggregationCollection.aggr_gtin = resLevel.unit_id;
        // this.aggregationCollection.level = resLevel.level;
      } else if (
        this.type_aggretion === 'serialization' ||
        this.type_aggretion === 'new'
      ) {
        if (resLevel.unit_id === undefined) {
          // console.log(
          //   'resLevel.unit_id',
          //   resLevel.unit_id,
          //   resLevel.unit_id === undefined,
          // );
          this.aggregationCollection.level = 0;
          if (resLevel.aggregate !== null) {
            state.visibleMessageServer(true, 'КМ уже находится в агрегате.');
            return null;
          }
        } else {
          this.aggregationCollection.level = resLevel.level + 1;
        }
        console.log(5);
      }
      this.aggregationCollection.task = resLevel.taskid;
      if (this.type_aggretion !== 'new') {
        console.log(6);
        const res = await apiRequest.getAggregateList(agrid);
        if (res.length !== 0) {
          res.forEach(a => {
            this.aggregationCollection.group = [
              ...this.aggregationCollection.group,
              {dm: a.dm, check: false},
            ];
          });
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
        console.log(7);
        this.auto_flag_aggregation = false;
      } else {
        console.log(8);
        if (resLevel.dm !== undefined) {
          this.aggregationCollection.group = [
            ...this.aggregationCollection.group,
            {dm: resLevel.dm, check: true},
          ];
        } else {
          this.aggregationCollection.group = [
            ...this.aggregationCollection.group,
            {dm: resLevel.unit_id, check: true},
          ];
        }

        this.auto_flag_aggregation = true;
        // if (resLevel.gtin !== undefined) {
        //   this.aggregationCollection.gtin = resLevel.gtin;
        // }
      }

      return this.getInfoThisAggregate(this.aggregationCollection.task);
      // const resTask = await apiRequest.getTask(this.aggregationCollection.task);
      // // console.log(9, resTask);
      // this.tasks = resTask;
      // this.aggregationCollection.gtin = resTask.product.gtin;
      // this.aggregationCollection.amount = resTask.amount;
      // this.aggregationCollection.line = resTask.line.id;
      // // console.log(this.aggregationCollection.group);
      // // console.log('$$$$$$$$$$', resTask);

      // const resSize = await apiRequest.getAllTasks(
      //   `?size=1&number=0&tasks=${this.aggregationCollection.task}`,
      // );
      // // console.log(
      // //   'resSize[0].dimensions[`${this.aggregationCollection.level}`]',
      // //   resSize[0].dimensions[`${this.aggregationCollection.level}`],
      // // );
      // if (
      //   resSize[0].dimensions[`${this.aggregationCollection.level}`] ===
      //   undefined
      // ) {
      //   console.log('resSize[0]', resSize[0].dimensions);
      //   state.visibleMessageServer(
      //     true,
      //     'Это последний уровень агегации, последующая сборка невозожна.',
      //   );
      //   return null;
      // }
      // this.aggregationCollection.aggr_name =
      //   resSize[0].dimensions[`${this.aggregationCollection.level}`].name;
      // if (resSize.length === 0) {
      //   return null;
      // }
      // for (let key in resSize[0].dimensions) {
      //   if (resSize[0].dimensions.hasOwnProperty(key)) {
      //     if (Number(key) === this.aggregationCollection.level) {
      //       this.aggregationCollection.size = resSize[0].dimensions[key].size;
      //     }
      //   }
      // }
      // this.aggregationCollection.size =
      //   resSize[0].dimensions[this.aggregationCollection.level].size;
      // this.agregationLoading = true;
      // console.log(10);

      // return this.aggregationCollection.group;
    } catch (e) {
      console.error('eeeee resLevel', e);
    }
  };

  getTemplate = async () => {
    try {
      const templateProduction = await apiRequest.getGtin(
        this.aggregationCollection.gtin,
      );
      // console.log(' templateProduction ', templateProduction.template_id);
      return templateProduction.template_id;
    } catch (e) {
      console.error(e);
    }
  };

  checkVariable = (variable, value) => {
    const regString = new RegExp(`{${variable}}`);
    if (
      this.aggregationCollection.printing_date.template_str.template.match(
        regString,
      )
    ) {
      this.aggregationCollection.printing_date.template_str.variable[
        `${variable}`
      ] = value;
      return true;
    } else {
      false;
    }
  };

  getLine = async () => {
    const line = await apiRequest.getLine(this.aggregationCollection.line);
    // console.log(
    //   ' * * * * * * * * * * * * * line * * * * * * * * * * *',
    //   line,
    //   this.aggregationCollection.level,
    // );
    let lineID;
    lineID = line.aggregation_levels.find(
      l => l.level === this.aggregationCollection.level,
    );
    if (lineID === undefined) {
      let count_lvl = this.aggregationCollection.level;
      while (lineID === undefined) {
        lineID = line.aggregation_levels.find(l => l.level === count_lvl - 1);
      }
    }
    console.log(
      ' * * * * * * * * * * * * * lineID * * * * * * * * * * *',
      lineID,
    );
    if (lineID) {
      let lang_printer = '';
      this.aggregationCollection.aggregation_components = lineID;
      const printer = lineID.printers[0];
      console.log('<========= printer line ======>', printer);
      let template;
      const resTemplate = await this.getTemplate();
      if (resTemplate === null || resTemplate === undefined) {
        template = lineID.template;
      }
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
      console.log('= = = =  = = = = lineID = = = = = = = = = = =', lineID);
      this.aggregationCollection.printing_date = {
        template_str: {
          template: template.template,
          variable: {},
        },
        setting_printer: {
          host: printer.ip,
          port: 9100,
          type_printer: lang_printer,
          number_labels: 1,
          printer_resolution: 300,
        },
      };
      console.log('  $$$$$$$$$$ $$$$$$$$$$$$$', this.tasks, '$$$$$$$$$$$$$$');
      const gtin0Line = this.tasks.dimensions['0'].gtin;
      const regGtin = /^01/;
      const kigu = regGtin.test(gtin0Line);
      if (lineID.generator_type === 0 && kigu && gtin0Line.length === 14) {
        return 9;
      }
      return lineID.generator_type;
    }
  };

  printCodeAggregation = async () => {
    try {
      state.setPrintingInProgress(true);
      const line = await this.getLine();
      // console.log('-------------------- line -------------------------');
      // console.log(line);
      // console.log('-------------------- line -------------------------');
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
        'this.aggregationCollection.aggr_dm',
        this.aggregationCollection.aggr_dm,
      );
      this.checkVariable('barcode', this.aggregationCollection.aggr_dm);
      await apiRequest.tsdPrinting(this.aggregationCollection.printing_date);
      console.log(
        ' ------ ----- printing_date ----- ------',
        this.aggregationCollection.printing_date,
      );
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
    }
  };

  rePrinting = async dm_id => {
    state.setPrintingInProgress(true);
    try {
      state.setRePrinting(true);
      await this.createListAgrehate(dm_id, true);
      setTimeout(async () => {
        console.log('this.aggregationCollection', this.aggregationCollection);
        await this.getLine();
        this.checkVariable('barcode', dm_id);
        await apiRequest.tsdPrinting(this.aggregationCollection.printing_date);
        console.log(this.aggregationCollection.printing_date);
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
        this.aggregationCollection.aggr_dm,
      );
      this.resetCountAggr();
      this.clearGroupAggregation();
    } catch (e) {
      console.error(e);
    }
  };
}

export default new StateAggregation();
