import {makeAutoObservable} from 'mobx';
import apiRequest from '../api/api.request';
import state from './state';
import async_state from './async_state';
import state_variable from './state_variable';
import state_debug from './state_debug';
import {error, tasksGreen} from '../../../style/var_style';
import checkDm from '../../agregation/check.dm';
import state_sets from './state_sets';

class stateAggregation {
  constructor() {
    makeAutoObservable(this);
  }

  agregationLoading = false;
  auto_flag_aggregation = false;
  aggregation_counter = 0;
  type_aggretion = '';
  aggr_dm_status = true;
  tasks = null;
  request_is_resolved = true;
  ignor_tasks = false;
  save_ignor_tasks = false;
  printer_free = null;
  printer_line = null;

  setParameters = (parametr, value) => {
    this[`${parametr}`] = value;
  };

  setTaskID = async (task, level) => {
    this.aggregationCollection = {
      ...this.aggregationCollection,
      task: task,
      level: level,
    };
  };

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
    this.structure_list_aggregation = [...this.structure_list_aggregation, obj];
  };

  setModalPrinterFlag = boolean => {
    this.modal_printer_flag = boolean;
  };

  setCompleteSizeAggregation = async () => {
    this.aggregationCollection.complete_size_aggregat =
      this.aggregationCollection.complete_size_aggregat + 1;
  };

  resetCountAggr = async () => {
    this.aggregation_counter = 0;
  };

  clearGroupAggregation = () => {
    this.aggregationCollection.group = [];
  };

  filterActiveGroupAggregation = () => {
    this.aggregationCollection.group = this.aggregationCollection.group.filter(
      dm => (!async_state.mode_scan_unit ? dm.check : !dm.check),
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
    console.log(el, this.aggregationCollection.group);
  };

  removeDMGroup = async el => {
    if (this.type_aggretion === 'new') {
      this.aggregation_counter = this.aggregation_counter - 1;
      return (this.aggregationCollection.group =
        this.aggregationCollection.group.filter(dm => dm.dm !== el));
    }
    if (state_sets.type_sets === 'new') {
      state_sets.removeDM(el);
    }
  };

  getDimensions = async task => {
    this.resetStructurListAggr();
    for (let key in task.dimensions) {
      this.updateStructureListAggr({
        level: key,
        name: task.dimensions[key].name,
        template: task.dimensions[key].template,
      });
    }
  };

  getInfoThisAggregate = async taskID => {
    const startTime = new Date(); // Записываем время начала выполнения функции
    try {
      // Параллельно выполняем запросы, если они независимы
      const [resTask, resSize] = await Promise.all([
        apiRequest.getTask(taskID),
        apiRequest.getAllTasksCreateAggregate(
          `?size=1&number=0&tasks=${encodeURIComponent(taskID)}`,
        ),
      ]);

      // Обновляем состояние задачи
      this.tasks = resTask;

      // Обновляем aggregationCollection
      const {product, line, dimensions} = resTask;
      this.aggregationCollection = {
        ...this.aggregationCollection,
        gtin: product.gtin,
        amount: resTask.amount,
        line: line.id,
        mandate: resTask.mandate,
        product_name: product.name,
        lifetime: product.lifetime,
        lifetime_unit: product.lifetime_unit,
        assortment_number: product.assortment_number,
        shift_number: resTask.shift_number,
        stock_number: resTask.stock_number,
        boiler_number: resTask.boiler_number,
        factory: product.factory_number_id,
        product: product.short_name,
        additional_text: product.additional_text,
        ean13barcode: product.barcode || product.gtin.replace(/^0/, ''),
        dimensions,

        beer_volume_ml: product.beer_volume_ml,
        complete_size_aggregat:
          resTask.aggregates[this.aggregationCollection.level]?.verified || 0,
      };

      // Проверяем, есть ли данные в resSize
      if (resSize.length === 0) {
        return null;
      }

      const currentLevel = this.aggregationCollection.level;
      const currentDimension = resSize[0].dimensions[currentLevel];
      this.aggregationCollection.template = currentDimension.template.template;
      console.log('currentLevel', currentLevel);
      console.log('resSize[0]', resSize[0], currentDimension);
      console.log('currentDimension', currentDimension.template);
      if (!currentDimension && this.type_aggretion === 'new') {
        state.visibleMessageServer(
          true,
          'Это последний уровень агрегации, последующая сборка невозможна.',
        );
        return null;
      }
      // Обновляем pack_name и size
      this.aggregationCollection.pack_name = currentDimension.name;
      this.aggregationCollection.size = currentDimension.size;

      // Устанавливаем флаг загрузки
      this.agregationLoading = true;
      console.log('resTask', resTask);
      return this.aggregationCollection.group;
    } catch (e) {
      console.error(e);
    } finally {
      console.log(
        'this.aggregationCollection == 2 ==>',
        this.aggregationCollection.dimensions['0'],
      );
      await state_debug.addRowDebugTime(
        'Получение информации по агрегату',
        startTime,
        500,
      );
      state.setLoadingPage(true);
    }
  };

  createListAgrehate = async (agrid, info) => {
    const startTime = new Date(); // Записываем время начала выполнения функции
    this.request_is_resolved = true;
    this.resetCountAggr();
    this.agregationLoading = false;
    this.resetaggregationCollection();
    console.log('createListAgrehate 0');
    try {
      const [resLevel, resAggregateList] = await Promise.all([
        apiRequest.getAggregateLevel(agrid),
        this.type_aggretion !== 'new'
          ? apiRequest.getAggregateList(agrid)
          : Promise.resolve([]),
      ]);
      console.log('createListAgrehate 1', resLevel);
      if (resLevel === null) {
        return null;
      }
      console.log('createListAgrehate 2');

      if (resLevel.status === 50 && !info) {
        state.visibleMessageServer(true, 'Код отбракован');
        return null;
      }
      console.log('createListAgrehate 3');

      // Обработка resLevel
      if (
        this.type_aggretion !== 'new' &&
        this.type_aggretion !== 'serialization'
      ) {
        this.aggregationCollection.level =
          resLevel.unit_id === undefined ? 0 : resLevel.level;
        this.aggregationCollection.aggr_gtin = resLevel.unit_id;
      } else if (
        this.type_aggretion === 'serialization' ||
        this.type_aggretion === 'new'
      ) {
        if (resLevel.unit_id === undefined) {
          this.aggregationCollection.level = 0;

          // state_aggregation.type_aggretion === 'new' &&
          //             freeDM.aggregate !== null &&
          //             !checkDm.checkPreaggr(freeDM)

          if (resLevel.aggregate !== null && !checkDm.checkPreaggr(resLevel)) {
            state.visibleMessageServer(true, 'КМ уже находится в агрегате.');
            return null;
          }
          console.log('createListAgrehate 4');
        } else {
          this.aggregationCollection.level = resLevel.level + 1;
        }
      }

      this.aggregationCollection.task = resLevel.taskid;

      // Обработка resAggregateList
      if (this.type_aggretion !== 'new') {
        if (resAggregateList.length !== 0) {
          this.aggregationCollection.group = resAggregateList.map(a => ({
            dm: a.dm,
            check: false,
          }));
          this.aggregationCollection.gtin = resAggregateList[0].gtin;
        } else {
          const aggr_res = await apiRequest.getAllAggregates(agrid);
          this.aggregationCollection.group = aggr_res.map(a => ({
            dm: a.unit_id,
            check: false,
          }));
        }
        this.auto_flag_aggregation = false;
      } else {
        const dm = resLevel.dm !== undefined ? resLevel.dm : resLevel.unit_id;
        this.aggregationCollection.group = [{dm, check: true}];
        this.auto_flag_aggregation = true;
      }

      return this.getInfoThisAggregate(this.aggregationCollection.task);
    } catch (e) {
      console.error('eeeee resLevel', e);
    } finally {
      console.log(
        'this.aggregationCollection ====>',
        this.aggregationCollection,
      );
      await state_debug.addRowDebugTime(
        'Сбор структуры агрегата',
        startTime,
        500,
      );
    }
  };

  // getTemplate = async () => {
  //   try {
  //     const templateProduction = await apiRequest.getGtin(
  //       this.aggregationCollection.gtin,
  //     );
  //     console.log('getTemplate', templateProduction.template_id);
  //     if (templateProduction) {
  //       // state_debug.addRowDebugAction(
  //       //   'Шаблон из продукции',
  //       //   templateProduction.template_id,
  //       //   tasksGreen,
  //       // );
  //     }
  //     return templateProduction.template_id;
  //   } catch (e) {
  //     console.error('getTemplate', e);
  //   }
  // };

  getTypePrinter = printer => {
    console.log('printer ====>', printer);
    let lang_printer;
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
    return lang_printer;
  };

  getLine = async reprinting => {
    try {
      const line = await apiRequest.getLine(this.aggregationCollection.line);
      console.log(' ----- getLine -----', line);
      let lineID;
      lineID = line.aggregation_levels.find(
        l => l.level === this.aggregationCollection.level,
      );
      if (lineID === undefined) {
        let count_lvl = this.aggregationCollection.level;
        while (lineID === undefined && count_lvl >= 0) {
          lineID = line.aggregation_levels.find(l => l.level === count_lvl);
          count_lvl = count_lvl - 1;
        }
      }
      if (lineID) {
        let lang_printer = '';
        this.aggregationCollection.aggregation_components = lineID;
        let printer = null;
        console.log('=== lineID ===>', lineID);
        if (!reprinting && !async_state.printer_free) {
          printer = lineID.printers[0];
        } else {
          console.log('lineID', JSON.parse(async_state.printer_reprinting));
          printer = JSON.parse(async_state.printer_reprinting);
        }
        if (printer === undefined) {
          state_debug.addRowDebugAction(
            `Печать агрегата по заданию ${this.aggregationCollection.task}`,
            'принетр не найден',
            error,
          );
          state.visibleMessageServer(
            true,
            'Ошибка! Принтер не найден. Выберите свободный принтер или добавьте принтер агрегата в линию и создайте новое задание!',
          );
        }
        let template;
        lang_printer = this.getTypePrinter(printer);
        const resTemplate = this.aggregationCollection.template;
        console.log('resTemplate', resTemplate);
        if (
          resTemplate === null ||
          resTemplate === undefined ||
          JSON.stringify(resTemplate) === '{}' ||
          resTemplate === ''
        ) {
          const templateDimensionsID = this.structure_list_aggregation.find(
            d => Number(d.level) === Number(this.aggregationCollection.level),
          );
          let templateDimensions;
          if (
            templateDimensionsID &&
            templateDimensionsID.template.template !== ''
          ) {
            templateDimensions = templateDimensionsID.template.template;
            if (templateDimensions !== '') {
              template = templateDimensionsID.template.template;
            }
          } else {
            const regIdLbEditor = /labeleditor_/;
            if (regIdLbEditor.test(lineID.template.template)) {
              // state_debug.addRowDebugAction(
              //   'Шаблон новой версии',
              //   lineID.template.template,
              //   tasksGreen,
              // );
              lang_printer = this.getTypePrinter(printer);
              const regID = lineID.template.template.match(/\d*$/);
              console.log(
                'const stringCodeTemplate =====> lang_printer',
                lang_printer,
                this.getTypePrinter(printer),
                printer,
              );
              const stringCodeTemplate = await apiRequest.getCodeTemplate(
                Number(regID),
                printer,
                lang_printer,
              );
              template = stringCodeTemplate;
            } else {
              template = lineID.template.template;
              // state_debug.addRowDebugAction(
              //   'Шаблон с линии',
              //   lineID.template.template,
              //   tasksGreen,
              // );
            }
          }
          // Проверка на шаблон версии редактора этикеток labeleditor_
        } else {
          const regIdLbEditor = /labeleditor_/;
          if (regIdLbEditor.test(resTemplate)) {
            // state_debug.addRowDebugAction(
            //   'Шаблон новой версии',
            //   JSON.stringify(resTemplate),
            //   tasksGreen,
            // );
            const regID = resTemplate.match(/\d*$/);
            const stringCodeTemplate = await apiRequest.getCodeTemplate(
              Number(regID),
              printer,
              lang_printer,
            );
            template = stringCodeTemplate;
          } else {
            template = resTemplate;
          }
        }

        this.aggregationCollection.printing_date = {
          template_str: {
            template: template,
            variable: {},
          },
          setting_printer: {
            host: printer.ip !== undefined ? printer.ip : printer.host,
            port: printer.port,
            type_printer: lang_printer,
            number_labels: 1,
            printer_resolution: 300,
          },
        };
        console.log(
          'this.aggregationCollection.printing_date',
          this.aggregationCollection.printing_date,
        );
        const gtin0Line = this.tasks.dimensions['0'].gtin;
        const regGtin = /^0\d{13}/;
        const kigu = regGtin.test(gtin0Line);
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
    } catch (e) {
      state_debug.addRowDebugAction(`Ошибка! getLine`, `${e}`, error);
      console.error('getLine', e);
    } finally {
      state_debug.addRowDebugAction(
        `getLine`,
        `${JSON.stringify(this.aggregationCollection.printing_date)}`,
        error,
      );
      await state_variable.writeVariable();
    }
  };

  refreshPrinterData = async printer => {
    this.aggregationCollection.printing_date = {
      ...this.aggregationCollection,
      setting_printer: {
        host: printer.host,
        port: printer.port,
        type_printer: this.getTypePrinter(printer),
        printer_resolution: 300,
      },
    };
  };

  printCodeAggregation = async () => {
    try {
      state.setPrintingInProgress(true);
      const line = await this.getLine();
      console.log(' ----- line ------', line);
      if (line === 0) {
        this.aggregationCollection.aggr_dm = await apiRequest.codegenAggrDmc();
      } else if (line === 2) {
        this.aggregationCollection.aggr_dm = await apiRequest.codegenAggrSscc();
      } else if (line === 9) {
        this.aggregationCollection.aggr_dm = await apiRequest.codegenAggrKigu();
      }
      await state_variable.writeVariable();
      await apiRequest.tsdPrinting(this.aggregationCollection.printing_date);
    } catch (e) {
      // const err = e.toJSON();
      console.error('printCodeAggregation', e);
    } finally {
      if (async_state.control_print_aggregation) {
        this.setModalPrinterFlag(true);
      } else {
        this.nextAggregation();
      }
      // this.setCompleteSizeAggregation();
      // this.resetCountAggr();
      state.setScanAllowed(true);
    }
  };

  rePrinting = async dm_id => {
    state.setPrintingInProgress(true);
    try {
      state.setRePrinting(true);
      await this.createListAgrehate(dm_id, true);
      this.aggregationCollection.aggr_dm = dm_id;
      state_debug.addRowDebugAction(
        `Код агрегата`,
        `${this.aggregationCollection.aggr_dm}`,
        tasksGreen,
      );
      setTimeout(async () => {
        await this.getLine(true);
        await state_variable.writeVariable();
        await apiRequest.tsdPrinting(this.aggregationCollection.printing_date);
      }, 200);
    } catch (e) {
      console.error(e);
      state_debug.addRowDebugAction(`rePrinting`, `${e}`, error);
    } finally {
      state.setRePrinting(false);
    }
  };

  nextAggregation = async () => {
    // console.log(
    //   'nextAggregation ===> this.aggregationCollection.complete_size_aggregat',
    //   this.aggregationCollection.complete_size_aggregat,
    //   'this.aggregationCollection.complete_size_aggregat + 1',
    //   this.aggregationCollection.complete_size_aggregat + 1,
    // );
    try {
      await apiRequest.postAggregation();
      await apiRequest.buildAggregate(
        this.aggregationCollection.group,
        this.aggregationCollection.aggr_dm.replace(/(92.*)|(91.*)|(93.*)/g, ''),
      );
      await apiRequest.patchAggrCount({
        verified: this.aggregationCollection.complete_size_aggregat + 1,
      });
      this.resetCountAggr();
      this.clearGroupAggregation();
      return true;
    } catch (e) {
      console.error(e);
    }
  };
}

export default new stateAggregation();
