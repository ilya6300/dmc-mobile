import { makeAutoObservable } from 'mobx';
import { error, tasksGreen } from '../../../style/var_style';
import checkDm from '../../agregation/check.dm';
import apiRequest from '../api/api.request';
import async_state from './async_state';
import state from './state';
import state_debug from './state_debug';
import state_printing from './state_printing';
import state_scan_code from './state_scan_code';
import state_sets from './state_sets';
import state_status from './state_status';
import state_task from './state_task';
import state_variable from './state_variable';
import {
  isParallelBuildForNew as isParallelBuildForNewUtil,
  isParallelBuildActive as isParallelBuildActiveUtil,
  shouldUseGroupParentForBuild,
} from '../../agregation/aggregationBuild.utils';
import { parseGs1Weight } from '../utils/gs1Weight';

const toNonNegativeInteger = value => {
  if (value === undefined || value === null || value === '') {
    return null;
  }
  const number = Number(value);
  return Number.isInteger(number) && number >= 0 ? number : null;
};

const parseFirstAvailableWeight = sources => {
  for (const source of sources) {
    if (source === undefined || source === null || source === '') {
      continue;
    }
    const parsed = parseGs1Weight(source);
    if (parsed.found) {
      return parsed;
    }
  }
  return parseGs1Weight('');
};

const getNextParentId = aggregate => {
  const parentId = aggregate?.parent_id;
  if (parentId !== null && parentId !== '' && parentId !== undefined) {
    return parentId;
  }
  return null;
};

const resolveDeltaWeightFromCode = (code, id) => {
  const backendWeight = toNonNegativeInteger(code?.weight);
  if (backendWeight !== null) {
    return backendWeight;
  }
  const fullCode =
    code?.dm_tail && (code?.dm || id)
      ? `${code?.dm || id}\x1D${String(code.dm_tail).replace(/^\x1D/, '')}`
      : null;
  const parsedWeight = parseFirstAvailableWeight([
    fullCode,
    id,
    code?.dm,
    code?.unit_id,
  ]);
  if (parsedWeight.found && parsedWeight.valid) {
    return parsedWeight.grams;
  }
  return null;
};

class stateAggregation {
  constructor() {
    makeAutoObservable(this);
  }

  agregationLoading = false;
  auto_flag_aggregation = false;
  aggregation_counter = 0; // счётчик агрегата 0 уровня
  aggregation_counter_parent = 0;
  type_aggretion = '';
  aggr_dm_status = true;
  tasks = null;
  request_is_resolved = true;
  printer_free = null;
  printer_line = null;
  kigu = false;
  tail = '';
  reprint = false;
  weight = 0;
  weight_parent = 0;
  aggr_00 = null;
  aggr_check_attach_start = true; // Флаг в компоненте проверка вложения отвечающий за: true - нужно отсканировать код агрегата, false - нужно отсканировать штучный код
  list_check_aggr_attach = null; // Список структуры в агрегате вложений
  parent_check_aggr_attach = ''; // Родитель при поиске
  parent_level_check_aggr_attach = 0;
  aggregationActive = {
    // Объект для сериалтзация, для распознования сценария
    yes: false, // Cериализация с агрегацией?
    level: 0, // Всего уровней агрегации в сериализации
    activeLvl: 0, // Активный уровень агргеции. Необходимо чтобы понимать какой уровень отправлять на печать
  };
  /** Целевой уровень сборки в режиме «Сбор агрегата» (new): L или L+1 */
  aggregationBuildTargetLevel = null;
  /** Активный уровень печати/next для режима new при параллельной сборке */
  aggregationBuildActiveLvl = 0;
  reg_x_sscc18 = /^\d{18}$/;
  reg_x_sscc20 = /^\d{20}$/;
  all_product = null; // Весь объект продукции

  // Обновление уровня агрегации для сериализации
  updateActiveLvlAggrSer = (name, lvl) => {
    this.aggregationActive[name] = lvl;
  };

  setAggregationBuildTargetLevel = level => {
    this.aggregationBuildTargetLevel = level;
    this.aggregationBuildActiveLvl = this.aggregationCollection.level;
  };

  setAggregationBuildActiveLvl = lvl => {
    this.aggregationBuildActiveLvl = lvl;
  };

  resetAggregationBuildMode = () => {
    this.aggregationBuildTargetLevel = null;
    this.aggregationBuildActiveLvl = 0;
    this.clearGroupAggregationParent();
  };

  isParallelBuildForNew = () =>
    isParallelBuildForNewUtil({
      typeAggretion: this.type_aggretion,
      buildTargetLevel: this.aggregationBuildTargetLevel,
      workLevel: this.aggregationCollection.level,
    });

  isParallelBuildActive = () =>
    isParallelBuildActiveUtil({
      typeAggretion: this.type_aggretion,
      typeSets: state_sets.type_sets,
      buildTargetLevel: this.aggregationBuildTargetLevel,
      workLevel: this.aggregationCollection.level,
    });

  aggr_status = ''; //запись статуса задания
  data_kigu = null; // Сохранённая кигушка
  status_scan_dm = 0; // При проверке кодов для агрегата, записывается статус кода

  modal_no_line_aggregate = false; // когда здесь true, появляется модальное окно которое предупреждает, что линия настроена некорректно и предложит начать работать с ранее напечтанными кодами агрегата
  sscc_from_db = false;

  activatedtipografyMode = () => {
    async_state.getStoreData('control_print_aggregation', true);
    async_state.getStoreData('control_print_sets', true);
    async_state.getStoreData('aggr_tipografiya', true);
    this.setModalPrinterFlag(true);
    this.setParameters('modal_no_line_aggregate', false);
  };

  closedtypografyMode = () => {
    this.setParameters('modal_no_line_aggregate', false);
  };

  setParameters = (parametr, value) => {
    this[`${parametr}`] = value;
  };

  setListCheckAggrAttach = obj => {
    this.list_check_aggr_attach = [...this.list_check_aggr_attach, obj];
  };

  upDateListCheckAggrAttach = (dm, name, indx) => {
    this.list_check_aggr_attach.map(d => {
      if (indx === d.id) {
        d.data = dm.dm;
        d.visible = true;
        d.name = name;
        return d;
      } else if (indx - 1 === d.id) {
        d.data = '|';
        d.visible = true;
        d.name = '|';
        return d;
      }
      return d;
    });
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
    status: 0,
    inWork: false,
    size: 0,
    dimensions: null,
    line: null,
    template: null,
    group: [],
    groupParent: [],
    complete_size_aggregat: 0,
    aggregation_components: null,
    printing_date: null,
    line_name: '',
    //
    mandate: '',
    taskdate: '',
    product_name: '',
    lifetime: '',
    expiration_date: '',
    lifetime_unit: '',
    assortment_number: 0,
    shift_number: 0,
    stock_number: 0,
    boiler_number: 0,
    factory: 0,
    product: null,
    additional_text: '',
    ean13barcode: '',
    type_product: '',
    beer_volume_ml: '',
    marking_system: '',
  };

  pendingSearchOpenCode = '';

  setPendingSearchOpenCode = code => {
    this.pendingSearchOpenCode = code ? String(code) : '';
  };

  consumePendingSearchOpenCode = () => {
    const code = this.pendingSearchOpenCode;
    this.pendingSearchOpenCode = '';
    return code || '';
  };

  clearPendingSearchOpenCode = () => {
    this.pendingSearchOpenCode = '';
  };

  setTypeAggregation = type => {
    this.type_aggretion = type;
  };

  updateItemAggregationCollection = (name, value) => {
    this.aggregationCollection[name] = value;
  };

  resetaggregationCollection = () => {
    this.structure_list_aggregation = [];
    this.aggregationCollection = {
      aggr_gtin: '',
      aggr_dm: '',
      gtin: '',
      pack_name: '',
      amount: 0,
      level: 0,
      task: 0,
      status: 0,
      inWork: false,
      size: 0,
      dimensions: null,
      line: null,
      template: null,
      group: [],
      groupParent: [],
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
  updateStructureItemAggr = (lvl, name, value) => {
    const itemID = this.structure_list_aggregation.find(
      item => Number(item.level) === lvl,
    );
    if (itemID) {
      itemID[name] = value;
    }
  };

  setModalPrinterFlag = boolean => {
    this.modal_printer_flag = boolean;
  };

  setCompleteSizeAggregation = (level, verified) => {
    this.updateStructureItemAggr(Number(level), 'verified', verified);
  };

  setcompleteSizeAggregat = count => {
    this.aggregationCollection.complete_size_aggregat = count;
  };

  resetCountAggr = () => {
    this.aggregation_counter = 0;
  };
  clearGroupAggregation = () => {
    this.resetCountAggr();
    this.aggregationCollection.group = [];
  };
  clearGroupAggregationParent = () => {
    this.aggregation_counter_parent = 0;
    this.aggregationCollection.groupParent = [];
  };

  finishParallelParentAfterBuild = () => {
    if (!this.isParallelBuildActive()) {
      return;
    }
    this.clearGroupAggregationParent();
    this.aggregationBuildActiveLvl = this.aggregationCollection.level;
    this.weight_parent = 0;
  };

  filterActiveGroupAggregation = () => {
    this.aggregationCollection.group = this.aggregationCollection.group.filter(
      dm => (!async_state.mode_scan_unit ? dm.check : !dm.check),
    );
  };

  // incrementCountAggr = async () => {
  //   return (this.aggregation_counter = this.aggregation_counter + 1);
  // };

  editDMGroup = async dm_id => {
    const dmID = this.aggregationCollection.group.find(
      dm => dm.dm === dm_id.dm,
    );
    // Режим НЕ для проверки агрегата
    if (this.type_aggretion !== 'check') {
      if (dmID && !async_state.mode_scan_unit) {
        this.aggregation_counter = this.aggregation_counter + 1;
        dmID.check = true;
      } else {
        dmID.check = true;
      }
    }
    // Режим ДЛЯ ПРОВЕРКИ агрегата
    if (this.type_aggretion === 'check') {
      console.log('!dmID 1', dmID);
      if (dmID) {
        console.log('!dmID 2', dmID);
        let code = await apiRequest.getAggregationID(dmID.dm);
        if (!code) {
          code = await apiRequest.dmInfo(dmID.dm)
        }
        console.log('!dmID 3', code);
        this.aggregation_counter = this.aggregation_counter + 1;
        dmID.check = true;
        dmID.number_in_task = code.number_in_task;
        dmID.parent_item_no = code.parent_item_no;
        dmID.parent_layer_no = code.parent_layer_no;
        console.log('!code', code, dmID);
      }
    }
    console.log('!dmID 4', dmID);
  };

  checkWeight = async tail => {
    const parsedWeight = parseGs1Weight(tail);
    return parsedWeight.found && parsedWeight.valid ? parsedWeight.grams : null;
  };

  addDMGroup = async (el, tail) => {
    const dm = this.aggregationCollection.group.find(dm => dm.dm === el.dm);
    if (dm) {
      return;
    }
    try {
      const parsedWeight = parseFirstAvailableWeight([tail, el.dm]);
      if (parsedWeight.found && !parsedWeight.valid) {
        return false;
      }
      const tailWeight = await this.checkWeight(tail);
      const backendWeight = toNonNegativeInteger(el.weight);
      const itemWeight = tailWeight !== null ? tailWeight : backendWeight;
      if (
        this.type_aggretion === 'new' &&
        this.aggregationCollection.size > 0 &&
        this.aggregationCollection.group.length >=
          this.aggregationCollection.size
      ) {
        return false;
      }
      this.aggregation_counter = this.aggregation_counter + 1;
      this.aggregationCollection.group = [
        ...this.aggregationCollection.group,
        itemWeight !== null ? { ...el, weight: itemWeight } : el,
      ];
      this.weight = this.aggregationCollection.group.reduce((sum, item) => {
        const weight = toNonNegativeInteger(item.weight);
        return weight === null ? sum : sum + weight;
      }, 0);
      return true;
    } catch (e) {
      console.error('Агрегация: не удалось агрегировать код', e?.message ?? e);
      return false;
    }
  };

  saveCollectionGroup = group => {
    this.aggregationCollection.group = group;
  };

  checkResetCollectionGroup = () => {
    this.aggregation_counter = 0;
    this.aggregationCollection.group.map(dm => {
      dm.check = false;
      return dm;
    });
  };
  addDMGroupParent = (dm, lvl, weight) => {
    if (
      this.type_aggretion === 'serialization' &&
      lvl === 1 &&
      async_state.control_print_aggregation
    ) {
      return;
    }
    const el = this.aggregationCollection.groupParent.find(
      el => el.dm === dm.replace(state.reg_x_tail, ''),
    );
    if (el) {
      console.warn(
        `Агрегация: код ${dm} уже находится в агрегате`,
      );
      return;
    }

    if (
      (this.type_aggretion === 'new' || state_sets.type_sets === 'new') &&
      this.isParallelBuildActive()
    ) {
      const parentItem = this.structure_list_aggregation.find(
        item => Number(item.level) === Number(this.aggregationBuildTargetLevel),
      );
      if (
        parentItem?.size &&
        this.aggregation_counter_parent >= parentItem.size
      ) {
        return false;
      }
    }

    try {
      this.aggregation_counter_parent = this.aggregation_counter_parent + 1;
      this.aggregationCollection.groupParent = [
        ...this.aggregationCollection.groupParent,
        {
          dm: dm.replace(state.reg_x_tail, ''),
          weight: toNonNegativeInteger(weight),
        },
      ];

      this.weight_parent = this.aggregationCollection.groupParent.reduce(
        (sum, item) => {
          const itemWeight = toNonNegativeInteger(item.weight);
          return itemWeight === null ? sum : sum + itemWeight;
        },
        0,
      );
      return true;
    } catch (e) {
      console.error(
        `Агрегация: не удалось агрегировать код. Уровень агрегата ${lvl}`,
        e?.message ?? e,
      );
    }
  };

  filterNewAggregate = () => {
    this.aggregationCollection.group = this.aggregationCollection.group.filter(
      dm => dm?.new === true,
    );
  };

  removeDMGroup = async el => {
    try {
      if (state_sets.type_sets === 'new') {
        state_sets.removeDM(el);
      }

      if (
        this.type_aggretion === 'new' ||
        state_sets.type_sets === 'new' ||
        this.type_aggretion === 'patch' ||
        this.type_aggretion === 'speed'
      ) {
        this.aggregation_counter = this.aggregation_counter - 1;
        this.aggregationCollection.group =
          this.aggregationCollection.group.filter(
            dm => dm.dm !== el && dm.dm !== state_scan_code.checkSsccOr(el),
          );
        this.weight = this.aggregationCollection.group.reduce((sum, item) => {
          const weight = toNonNegativeInteger(item.weight);
          return weight === null ? sum : sum + weight;
        }, 0);
        return this.aggregationCollection.group;
      }
    } catch (e) {
      console.error(
        'Агрегация: не удалось изъять код из агрегата',
        e?.message ?? e,
      );
    }
  };

  getDimensions = async task => {
    this.resetStructurListAggr();
    for (let key in task.dimensions) {
      this.updateStructureListAggr({
        level: Number(key),
        name: task.dimensions[key].name,
        size: task.dimensions[key].size,
        template: task.dimensions[key].template,
        verified: task.aggregates[key]?.verified,
        defects: task.aggregates[key]?.defects,
        gtin: task.dimensions[key]?.gtin,
      });
    }
    return true;
  };

  getInfoThisAggregate = async taskID => {
    try {
      const [resTask, resSize] = await Promise.all([
        apiRequest.getTask(taskID),
        apiRequest.getAllTasksCreateAggregate(
          `?size=1&number=0&tasks=${encodeURIComponent(taskID)}`,
        ),
      ]);
      // Сохраняем статус задания
      state_task.setParameters('task_status', resTask.status);
      if (resTask) {
        // Обновляем состояние задачи
        console.log('Счётчики кода задания -', resTask.taskid, resTask.count);
        if (
          resTask?.aggregates &&
          resTask?.aggregates !== null &&
          JSON.stringify(resTask?.aggregates) !== '{}'
        ) {
          console.log(
            'Счётчики агрегатов задания -',
            resTask.taskid,
            resTask.aggregates,
          );
        } else {
          console.log(
            `Счётчики агрегатов задания - ${resTask.taskid}, не найдены.`,
          );
        }

        this.tasks = resTask;
        if (this.tasks.status !== 60) {
          this.aggregationCollection.inWork = true;
        } else {
          this.aggregationCollection.inWork = false;
        }
        this.aggregationCollection.status = this.tasks.status;
        // Обновляем aggregationCollection

        const { product, line, dimensions } = resTask;
        const currentLevel = this.aggregationCollection.level;
        this.aggregationCollection = {
          ...this.aggregationCollection,
          gtin: product.gtin,
          amount: resTask.amount,
          line: line.id,
          mandate: resTask.mandate,
          taskdate: resTask.taskdate,
          product_name: product.name,
          lifetime: product.lifetime,
          expiration_date: resTask.expiration_date,
          lifetime_unit: product.lifetime_unit,
          assortment_number: product.assortment_number,
          shift_number: resTask.shift_number,
          stock_number: resTask.stock_number.replace(
            new RegExp(`^\\d{${product.gtin.length + 6}}`),
            '',
          ),
          boiler_number: resTask.boiler_number,
          factory: product.factory_number_id,
          product: product.short_name,
          additional_text: product.additional_text,
          ean13barcode: product.barcode || product.gtin.replace(/^0/, ''),
          dimensions: dimensions,
          type_product: product.type,
          beer_volume_ml: product.beer_volume_ml,
          // weight:
          complete_size_aggregat:
            resTask.aggregates[this.aggregationCollection.level]?.verified || 0,
          marking_system: resTask.marking_system,
          crpt_inn: product.crpt_inn,
          currentDimension: resSize[0].dimensions[currentLevel],
          error_state: resTask.error_state,
          line_name: line.name,
        };
        this.all_product = product;
        // Проверяем, есть ли данные в resSize
        if (resSize.length === 0) {
          return null;
        }

        const currentDimension = resSize[0].dimensions[currentLevel];
        if (!currentDimension) return null;
        this.aggregationCollection.pack_ean13barcode =
          currentDimension?.gtin !== null && currentDimension?.gtin
            ? currentDimension?.gtin.replace(/^0/, '')
            : '';
        this.aggregationCollection.template =
          currentDimension.template.template;

        if (!currentDimension && this.type_aggretion === 'new') {
          state.visibleMessageServer(
            true,
            'Это последний уровень агрегации, последующая сборка невозможна.',
          );
          return null;
        }
        console.log(
          '!currentDimension',
          currentDimension,
          resSize[0].dimensions,
        );
        // Обновляем pack_name и size
        this.aggregationCollection.pack_name = currentDimension.name;
        this.aggregationCollection.size = currentDimension.size;

        await this.getDimensions(resSize[0]);
        return this.aggregationCollection.group;
      }
    } catch (e) {
      console.error(
        'Агрегация: не удалось получить информацию о агрегатах',
        e?.message ?? e,
      );
    } finally {
      state.setLoadingPage(true);
    }
  };

  searchTail = aggr_dm => {
    this.tail = '';
    if (!aggr_dm) {
      console.log('Агрегация: крипто-хвост не найден');
      return;
    }
    if (aggr_dm.dm_91 !== '' && aggr_dm.dm_91 !== null) {
      this.tail += `${aggr_dm.dm_91}`;
    }
    if (aggr_dm.dm_92 !== '' && aggr_dm.dm_92 !== null) {
      this.tail += `${aggr_dm.dm_92}`;
    }
    if (aggr_dm.dm_93 !== '' && aggr_dm.dm_93 !== null) {
      this.tail = `${aggr_dm.dm_93}`;
    }
    if (this.tail !== '') {
      console.log(`Агрегация: крипто-хвост получен - ${this.tail}`);
    } else {
      console.log('Агрегация: крипто-хвост не найден');
    }
  };

  createListAgrehate = async (agrid, info) => {
    // Сбрасываем значения
    this.sscc_from_db = false;
    this.weight = 0;
    this.request_is_resolved = true;
    this.resetCountAggr();
    this.resetaggregationCollection();
    this.data_kigu = null;
    state_printing.setParameters('template_is_update', true);
    try {
      const [resLevel, resAggregateList] = await Promise.all([
        apiRequest.getAggregateLevel(agrid),
        this.type_aggretion !== 'new'
          ? apiRequest.getAggregateList(agrid)
          : Promise.resolve([]),
      ]);
      if (resLevel === null) {
        if (
          this.type_aggretion !== 'new' &&
          this.type_aggretion !== 'serialization'
        ) {
          // state.visibleMessageServer(true, 'Уровень агрегации отсутствует');
        }
        return null;
      }
      this.searchTail(resLevel);
      if (
        (resLevel.status === 50 && this.type_aggretion === 'new') ||
        (resLevel.status === 50 && this.type_aggretion === 'serialization')
      ) {
        state_status.writeErrorCode(7, agrid);
        return { status: 50 };
      }
      this.aggregationCollection.aggregated = resLevel.aggregated;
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
          if (
            resLevel.aggregate !== null &&
            !checkDm.checkPreaggr(resLevel) &&
            resLevel.aggregate !== ''
          ) {
            return null;
          }
        } else {
          this.aggregationCollection.level = resLevel.level + 1;
        }
      }
      this.aggregationCollection.task = resLevel.taskid;
      if (
        this.type_aggretion !== 'new' &&
        this.type_aggretion !== 'serialization'
      ) {
        if (resAggregateList && resAggregateList?.length !== 0) {
          this.aggregationCollection.group = resAggregateList.map(a => {
            const item = {
              dm: a.dm,
              check: false,
              new: false,
              status: a.status,
            };
            const backendWeight = toNonNegativeInteger(a.weight);
            if (backendWeight !== null) {
              item.weight = backendWeight;
            }
            return item;
          });
          this.aggregationCollection.gtin = resAggregateList[0].gtin;
        } else {
          const aggr_res = await apiRequest.getAllAggregates(agrid);
          if (aggr_res) {
            this.aggregationCollection.group = aggr_res.map(a => ({
              dm: a.unit_id,
              check: false,
              new: false,
              weight: a.weight,
              status: a.status,
            }));
          }
        }
        this.weight = this.aggregationCollection.group.reduce((sum, item) => {
          const itemWeight = toNonNegativeInteger(item.weight);
          return itemWeight === null ? sum : sum + itemWeight;
        }, 0);
        this.auto_flag_aggregation = false;
      } else {
        if (this.type_aggretion !== 'serialization') {
          const dm = resLevel.dm !== undefined ? resLevel.dm : resLevel.unit_id;
          const item = {
            dm,
            check: true,
            status: resLevel.status,
          };
          const backendWeight = toNonNegativeInteger(resLevel.weight);
          if (backendWeight !== null) {
            item.weight = backendWeight;
          }
          this.addDMGroup(item, info);
          this.auto_flag_aggregation = true;
        }
      }
      return this.getInfoThisAggregate(this.aggregationCollection.task);
    } catch (e) {
      console.error('Ошибка создания списка агрегата', e);
    }
  };

  getTypePrinter = printer => {
    let print = printer.printers[0];
    if (print?.name === null || !print) {
      return state_status.writeErrorPrinter(2);
    }
    const lang_printer = state_printing.checkTypePrint(print.type);
    if (lang_printer === null || lang_printer === undefined) return;
    return lang_printer;
  };

  // Получить шаблон
  getTemplate = async (lang_printer, printer, lvl, line) => {
    try {
      let resTemplate;
      let template;

      //  Не свободный шаблон
      if (!async_state.template_free) {
        // Агрегат
        if (this.aggregationCollection.type_product !== 'BUNDLE') {
          const templateDimensionsID = this.structure_list_aggregation.find(
            d => Number(d.level) === Number(lvl),
          );
          if (
            templateDimensionsID.template.template ||
            templateDimensionsID.template.template !== ''
          ) {
            resTemplate = templateDimensionsID.template.template;
            state_debug.addRowDebugAction(
              `Получен шаблон из уровня агрегации продукции`,
              `${resTemplate}`,
              tasksGreen,
            );
            // Свободный шаблон
          } else {
            state_debug.addRowDebugAction(
              `Получен шаблон из уровня агрегации линии`,
              line.template.template,
              tasksGreen,
            );

            resTemplate = line.template.template;
          }
        }
        // Набор (L0) или агрегат L1+ при parallel BUNDLE
        if (this.aggregationCollection.type_product === 'BUNDLE') {
          if (Number(lvl) === 0) {
            const product_template = this.all_product?.template?.template;
            if (
              product_template !== null &&
              product_template !== '' &&
              product_template !== undefined
            ) {
              resTemplate = product_template;
            } else {
              resTemplate = line.template.template;
            }
          } else {
            const templateDimensionsID = this.structure_list_aggregation.find(
              d => Number(d.level) === Number(lvl),
            );
            if (
              templateDimensionsID?.template?.template ||
              templateDimensionsID?.template?.template !== ''
            ) {
              resTemplate = templateDimensionsID.template.template;
              state_debug.addRowDebugAction(
                `Получен шаблон из уровня агрегации продукции (BUNDLE L${lvl})`,
                `${resTemplate}`,
                tasksGreen,
              );
            } else {
              resTemplate = line.template.template;
            }
          }
        }
      } else {
        console.log(
          `Внимание! Выбран свободный шаблон! ${
            JSON.parse(async_state.template_reprinting).name
          }`,
        );

        resTemplate = JSON.parse(async_state.template_reprinting).template;
      }

      const regIdLbEditor = /labeleditor_/;
      if (regIdLbEditor.test(resTemplate)) {
        const regID = resTemplate.match(/\d*$/);
        const stringCodeTemplate = await apiRequest.getCodeTemplate(
          Number(regID),
          printer.printers[0],
          lang_printer,
        );
        template = stringCodeTemplate;
      } else {
        template = resTemplate;
      }
      if (template) {
        return template;
      } else {
        return undefined;
      }
    } catch (e) {
      console.error(
        'Агрегация: не удалось получить шаблон для печати',
        e?.message ?? e,
      );
    } finally {
      state_printing.setParameters('template_is_update', false);
    }
  };

  getTypeCodeAggregate = async (lineID, lvl) => {
    const gtin0Line = this.tasks.dimensions['0'].gtin;
    const regGtin = /^0\d{13}/;
    const kigu = regGtin.test(gtin0Line);
    const printLevel = Number(lvl);
    if (
      (kigu && printLevel === 0) ||
      (this.aggregationCollection.type_product === 'BUNDLE' && printLevel === 0)
    ) {
      this.kigu = true;
      console.log(
        'Генератор кода агрегата выбран КИГУ',
        `GTIN: ${gtin0Line}`,
        `Тип продукции: ${this.aggregationCollection.type_product}`,
        `Уровень печати: ${printLevel}`,
      );
      return 99;
    } else {
      console.log(
        `Генератор кода агрегата выбран ${lineID.generator_type}`,
        `Тип продукции: ${this.aggregationCollection.type_product}`,
        `Уровень печати: ${printLevel}`,
      );
      this.kigu = false;
      return lineID.generator_type;
    }
  };

  getLineID = async lvl => {
    const line = await apiRequest.getLine(this.aggregationCollection.line);
    if (!line) {
      return state_debug.addRowDebugAction(
        `Не удалось найти линию`,
        `${this.aggregationCollection.line}`,
        error,
      );
    }
    const lineID = line.aggregation_levels.find(l => l.level === lvl);
    return { line: line, lineID: lineID };
  };

  getLine = async (lvl, reprint) => {
    try {
      state_status.setParametersStatusPrinter(false);
      const l = await this.getLineID(lvl);
      if (l.lineID === undefined) {
        // рефактор левел
        let count_lvl = lvl;
        while (l.lineID === undefined && count_lvl >= 0) {
          l.lineID = l.aggregation_levels.find(l => l.level === count_lvl);
          count_lvl = count_lvl - 1;
        }
      }
      if (l.lineID) {
        let lang_printer = '';
        this.aggregationCollection.aggregation_components = l.lineID;
        let printer = null;
        if (!async_state.printer_free && !reprint) {
          printer = l.lineID;
        } else {
          printer = { printers: [JSON.parse(async_state.printer_reprinting)] };
        }
        console.log(
          'Выбран принтера',
          printer,
          '. Свободный принтер -',
          async_state.printer_free,
          'режим повтора печати - ',
          reprint,
          '. Свободный принтер в памяти приложения',
          { printers: [JSON.parse(async_state.printer_reprinting)] },
          'притнер выбран из ',
          !async_state.printer_free && !reprint
            ? 'линии'
            : 'из памяти свободного принетра',
          'настройки принтера для печати -',
          printer,
        );
        if (
          printer === undefined ||
          (async_state.printer_free &&
            JSON.parse(async_state.printer_reprinting).name === null)
        ) {
          if (
            async_state.printer_free &&
            JSON.parse(async_state.printer_reprinting).name === null
          ) {
            console.error(
              'У вас выбран режим свободного принтера, но при этом не выбран принтер. Печать невозможна!',
            );
          }

          return state_status.writeErrorPrinter(2);
        }

        // Шаблон
        lang_printer = this.getTypePrinter(printer);
        const printTemplate = await this.getTemplate(
          lang_printer,
          printer,
          lvl,
          l.line.aggregation_levels[lvl],
        );
        if (!printTemplate) {
          state_status.writeErrorPrinter(11);
        }

        // Шаблон конец
        this.aggregationCollection.printing_date = {
          template_str: {
            template: printTemplate,
            variable: {},
          },
          setting_printer: {
            host:
              printer.printers[0].ip !== undefined
                ? printer.printers[0].ip
                : printer.printers[0].host,
            port: printer.printers[0].port,
            type_printer: lang_printer,
            number_labels: 1,
            printer_resolution: 300,
          },
        };
        const typeCodeAggregate = await this.getTypeCodeAggregate(
          l.lineID,
          lvl,
        );
        return typeCodeAggregate;
      }
    } catch (e) {
      state_debug.addRowDebugAction(`Ошибка! getLine`, `${e}`, error);
      console.error(`Агрегация: Не удалось получить тип кода агрегата`, e?.message ?? e);
    }
  };

  getAggrGTIN = () => {
    const aggtGTIN =
      this.aggregationCollection.dimensions[this.aggregationCollection.level]
        .gtin;
    if (aggtGTIN || (aggtGTIN !== null && aggtGTIN !== '')) {
      return String(aggtGTIN).padStart(14, '0');
    } else {
      return this.aggregationCollection.gtin;
    }
  };

  // не используется?????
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

  generationCodeAggregation = async (lvl, line) => {
    try {
      if (line === 11) {
        this.aggregationCollection.aggr_dm =
          await apiRequest.codegenAggr7utrav2(lvl);
        return;
      }

      if (state.checkVersionServer('1047')) {
        const useGroupParent = shouldUseGroupParentForBuild({
          typeAggretion: this.type_aggretion,
          typeSets: state_sets.type_sets,
          parent: lvl,
          buildTargetLevel: this.aggregationBuildTargetLevel,
          workLevel: this.aggregationCollection.level,
        });
        const package_size = (
          useGroupParent
            ? this.aggregationCollection.groupParent
            : this.aggregationCollection.group
        ).length;

        const uniqueCode = await apiRequest.codegenAggrUnique(
          this.aggregationCollection.task,
          lvl,
          this.weight,
          this.aggregationCollection.factory || 0,
          package_size,
        );
        if (uniqueCode?.status === 404) {
          return false;
        }
        if (this.kigu && typeof uniqueCode !== 'string') {
          return false;
        }
        this.aggregationCollection.aggr_dm = uniqueCode;
      } else {
        if (line === 0) {
          this.aggregationCollection.aggr_dm = await apiRequest.codegenAggrDmc(
            lvl,
            apiRequest.updateCountAggrPrinting(lvl),
          );
        } else if (line === 2 || line === 5) {
          this.aggregationCollection.aggr_dm = await apiRequest.codegenAggrSscc(
            lvl,
            line,
          );
          apiRequest.updateCountAggrPrinting(lvl);
        } else if (line === 3 || line === 10) {
          this.aggregationCollection.aggr_dm =
            await apiRequest.codegenAggrBelarus(lvl, line === 10);
          apiRequest.updateCountAggrPrinting(lvl);
        } else if (line === 6) {
          this.aggregationCollection.aggr_dm =
            await apiRequest.codegenAggrKitu();
          apiRequest.updateCountAggrPrinting(lvl);
        } else if (line === 7) {
          this.aggregationCollection.aggr_dm =
            await apiRequest.codegenAggrKituAlt1();
          apiRequest.updateCountAggrPrinting(lvl);
        } else if (line === 99) {
          this.aggregationCollection.aggr_dm =
            await apiRequest.codegenAggrKigu();
        }
        if (line === 8) {
          this.aggregationCollection.aggr_dm =
            await apiRequest.codegenAggrKituAlt2();
          apiRequest.updateCountAggrPrinting(lvl);
        }
        if (line === 9) {
          this.aggregationCollection.aggr_dm =
            await apiRequest.codegenAggrKituAlt3();
          apiRequest.updateCountAggrPrinting(lvl);
        }
        if (line === 4) {
          return state.visibleMessageServer(
            true,
            'Приложение на данный момент не работает с кодами агрегата "7 утра" версии 1',
          );
        }
      }
    } catch (e) {
      console.error('Не удалось сгенерировать код агрегата', e);
    }
  };

  printCodeAggregation = async lvl => {
    if (async_state.aggr_tipografiya) {
      return this.setModalPrinterFlag(true);
    }

    try {
      state.setPrintingInProgress(true);
      const line = await this.getLine(lvl);
      if (state_status.status_printer.error) {
        if (
          state_status.status_printer.status_error === 11 ||
          state_status.status_printer.status_error === 2
        ) {
          this.modal_no_line_aggregate = true;
        }
        return state_status.showMessageStatusPrinter();
      }
      const generationOk = await this.generationCodeAggregation(lvl, line);
      // if (line === 0) {
      //   this.aggregationCollection.aggr_dm = await apiRequest.codegenAggrDmc(
      //     lvl,
      //     apiRequest.updateCountAggrPrinting(lvl),
      //   );
      // } else if (line === 2 || line === 5) {
      //   this.aggregationCollection.aggr_dm = await apiRequest.codegenAggrSscc(
      //     lvl,
      //     line,
      //   );
      //   apiRequest.updateCountAggrPrinting(lvl);
      // } else if (line === 3 || line === 10) {
      //   this.aggregationCollection.aggr_dm =
      //     await apiRequest.codegenAggrBelarus(lvl, line === 10);
      //   apiRequest.updateCountAggrPrinting(lvl);
      // } else if (line === 6) {
      //   this.aggregationCollection.aggr_dm = await apiRequest.codegenAggrKitu();
      //   apiRequest.updateCountAggrPrinting(lvl);
      // } else if (line === 7) {
      //   this.aggregationCollection.aggr_dm =
      //     await apiRequest.codegenAggrKituAlt1();
      //   apiRequest.updateCountAggrPrinting(lvl);
      // } else if (line === 99) {
      //   this.aggregationCollection.aggr_dm = await apiRequest.codegenAggrKigu();
      // }
      // if (line === 8) {
      //   this.aggregationCollection.aggr_dm =
      //     await apiRequest.codegenAggrKituAlt2();
      //   apiRequest.updateCountAggrPrinting(lvl);
      // }
      // if (line === 9) {
      //   this.aggregationCollection.aggr_dm =
      //     await apiRequest.codegenAggrKituAlt3();
      //   apiRequest.updateCountAggrPrinting(lvl);
      // }
      // if (line === 4) {
      //   return state.visibleMessageServer(
      //     true,
      //     'Приложение на данный момент не работает с кодами агрегата "7 утра"',
      //   );
      // }
      if (
        generationOk === false ||
        this.aggregationCollection.aggr_dm?.status === 404
      ) {
        state.setPrintingInProgress(false);
        if (this.kigu && !state.server_msg_modal) {
          state.visibleMessageServer(
            true,
            'Нет подходящих КИГУ в БД для этого задания',
          );
        }
        return;
      }
      if (
        !this.aggregationCollection.printing_date.template_str.template ||
        this.aggregationCollection.printing_date.template_str.template ===
          null ||
        this.aggregationCollection.printing_date.template_str.template === ''
      ) {
        state_debug.addRowDebugAction(
          `Сбор агрегата. Не удалось получить шаблон для печати. Проверьте уровни агрегации в продукции или на линии`,
          ``,
          error,
        );
        return console.error(
          'Сбор агрегата. Не удалось получить шаблон для печати. Проверьте уровни агрегации в продукции или на линии',
        );
      }
      const resVar = await state_variable.writeVariable(
        lvl,
        this.aggregationCollection.aggr_dm,
      );
      if (!resVar) return;

      const res = await apiRequest.tsdPrinting(
        this.aggregationCollection.printing_date,
      );
      console.log(
        'Ответ от станции печати - ',
        res?.status,
        res?.data,
        res?.config,
      );
      if (res) {
        state.setParamrtersRetry('modal', false);
        state.setParamrtersRetry('function', null);
        if (
          (async_state.control_print_aggregation &&
            this.type_aggretion === 'serialization') ||
          (async_state.control_print_aggregation &&
            this.type_aggretion === 'new') ||
          (async_state.control_print_aggregation &&
            state_sets.type_sets === 'new' &&
            this.isParallelBuildActive() &&
            Number(lvl) === Number(this.aggregationBuildTargetLevel)) ||
          (async_state.control_print_sets &&
            state_sets.type_sets === 'new' &&
            Number(lvl) === Number(this.aggregationCollection.level))
        ) {
          this.setModalPrinterFlag(true);
        } else {
          const skipAutoNextParallel = this.isParallelBuildActive();
          if (
            (this.type_aggretion === 'serialization' && lvl !== 0) ||
            (this.type_aggretion === 'new' && !skipAutoNextParallel)
          ) {
            this.nextAggregation(lvl);
          }
        }
        state.setScanAllowed(true);
        return res;
      }
    } catch (e) {
      state.setParamrtersRetry('messages', [
        'Печать не удалась, проверьте настройки подключения и доступность принтера',
        `host принтера: ${
          this.aggregationCollection.printing_date !== null
            ? this.aggregationCollection.printing_date.setting_printer.host
            : ' не удалось получить принтер'
        }`,
        `Тип принтера: ${
          this.aggregationCollection.printing_date !== null
            ? this.aggregationCollection.printing_date?.setting_printer
                .type_printer
            : 'не удалось получить тип принтера'
        }`,
        ` Шаблон печати: ${
          this.aggregationCollection.printing_date !== null
            ? this.aggregationCollection.printing_date?.template_str.template.slice(
                0,
                100,
              )
            : 'не удалось получить шаблон'
        }`,
      ]);
      state.setParamrtersRetry('modal', true);
      console.error(
        `Агрегация: ошибка печати кода агрегата, level=${this.aggregationCollection?.level}`,
        e?.message ?? e,
      );
    }
  };

  rePrinting = async dm_id => {
    state.setPrintingInProgress(true);
    try {
      state.setRePrinting(true);
      const res = await this.createListAgrehate(dm_id, true);
      if (res) {
        this.aggregationCollection.aggr_dm = dm_id;
        state_debug.addRowDebugAction(
          `Код агрегата`,
          `${this.aggregationCollection.aggr_dm}`,
          tasksGreen,
        );
        setTimeout(async () => {
          this.reprint = true;
          // рефактор lvl
          const res = await this.getLine(
            this.aggregationCollection.level,
            true,
          );
          if (res || res === 0) {
            const resVar = await state_variable.writeVariable(
              this.aggregationCollection.level,
              this.aggregationCollection.aggr_dm,
            );
            if (resVar) {
              await apiRequest.tsdPrinting(
                this.aggregationCollection.printing_date,
              );
            }
          }
        }, 200);
      }
    } catch (e) {
      console.error(
        `Агрегация: ошибка повторной печати, unit_id=${dm_id}`,
        e?.message ?? e,
      );
      state_debug.addRowDebugAction(`rePrinting`, `${e}`, error);
    } finally {
      state.setRePrinting(false);
    }
  };

  nextAggregation = async (parent, propsObj) => {
    try {
      if (
        state_sets.type_sets === 'new' &&
        this.isParallelBuildActive() &&
        Number(parent) === Number(this.aggregationBuildTargetLevel)
      ) {
        const parentCode = this.aggregationCollection.aggr_dm?.replace(
          state.reg_x_tail,
          '',
        );
        if (
          parentCode &&
          this.aggregationCollection.groupParent.some(g => g.dm === parentCode)
        ) {
          state.visibleMessageServer(
            false,
            'Для сборки агрегата 1 уровня нужен код с печати этого уровня. Повторите печать.',
          );
          return false;
        }
      }
      if (!this.sscc_from_db) {
        await apiRequest.postAggregation(parent);
      }
      await apiRequest.buildAggregate(
        this.aggregationCollection.aggr_dm.replace(state.reg_x_tail, ''),
        parent,
      );
      const getCountAgg = await apiRequest.checkCountAggr(
        this.aggregationCollection.task,
        parent,
      );
      if (getCountAgg) {
        this.weight = 0;
        if (propsObj && propsObj?.type === 'sets') {
          await apiRequest.updateCountTask(this.aggregationCollection.task, {
            verified: getCountAgg.verified + 1,
            printed: getCountAgg.printed + 1,
          });
          state_sets.incrementCounterSet(state_sets.setCollection.counter + 1);
        }
        // if (!async_state.aggr_tipografiya) {
        //   await apiRequest.patchAggrCount(
        //     { printed: getCountAgg.printed + 1 },
        //     parent,
        //   );
        // }
        const patchRes = await apiRequest.patchAggrCount(
          {
            verified: getCountAgg.verified + 1,
          },
          parent,
        );

        if (patchRes) {
          this.setCompleteSizeAggregation(parent, patchRes.data.data.verified);
          if (state_sets.type_sets === 'new') {
            state_sets.clearSet();
          }
        }
        // Сбрасываем уровень для сериализации если напечатан 1 уровень
        if (
          this.type_aggretion === 'serialization' &&
          this.aggregationActive.activeLvl === 1 &&
          !async_state.control_print_aggregation
        ) {
          setTimeout(() => {
            this.updateActiveLvlAggrSer('activeLvl', 0);
            this.weight_parent = 0;
          }, 20);
        }
        if (
          this.isParallelBuildActive() &&
          Number(parent) === Number(this.aggregationBuildTargetLevel) &&
          patchRes
        ) {
          this.finishParallelParentAfterBuild();
        }
        return true;
      } else {
        state.visibleMessageServer(
          false,
          'Ошибка! Не удалось получить счётчики агрегации в задание! Дальнейшая работа невозможна! Проверьте счётчики в задание или обратитесь в техническую поддержку!',
        );
        console.error(
          `Ошибка! Не удалось получить счётчики агрегации c индексом - ${this.aggregationActive.activeLvl} в задание! Дальнейшая работа невозможна!`,
        );
      }
    } catch (e) {
      console.error(
        `Агрегация: ошибка перехода на следующий агрегата, level=${parent}`,
        e?.message ?? e,
      );
    }
  };

  resolveItemDeltaWeight = async dm_id => {
    let code = null;
    if (this?.aggregationCollection?.level === 0) {
      code = await apiRequest.dmInfo(dm_id);
    } else {
      code = await apiRequest.getAggregationID(dm_id);
    }
    return resolveDeltaWeightFromCode(code, dm_id);
  };

  computeNetWeightDeltaFromCodes = async (addCodes = [], removeCodes = []) => {
    let delta = 0;
    let hasKnown = false;
    for (const code of addCodes) {
      const itemWeight = await this.resolveItemDeltaWeight(code.dm);
      if (itemWeight !== null) {
        delta += itemWeight;
        hasKnown = true;
      }
    }
    for (const code of removeCodes) {
      const itemWeight = await this.resolveItemDeltaWeight(code.dm);
      if (itemWeight !== null) {
        delta -= itemWeight;
        hasKnown = true;
      }
    }
    return { delta, hasKnown };
  };

  captureParentWeightChain = async startParentId => {
    const chain = [];
    const visited = new Set();
    let currentParentId = startParentId;
    while (currentParentId) {
      const parent = await apiRequest.getAggregationID(currentParentId);
      if (!parent?.unit_id) {
        break;
      }
      if (visited.has(parent.unit_id)) {
        break;
      }
      visited.add(parent.unit_id);
      const baseWeight = toNonNegativeInteger(parent.weight);
      if (baseWeight === null) {
        break;
      }
      chain.push({ unit_id: parent.unit_id, weight: baseWeight });
      currentParentId = getNextParentId(parent);
    }
    return chain;
  };

  applyWeightDeltaToChainSnapshot = async (chain, delta) => {
    for (const node of chain) {
      const newWeight = node.weight + delta;
      if (!Number.isInteger(newWeight) || newWeight < 0) {
        return;
      }
      const res = await apiRequest.upDateAggregationID(node.unit_id, {
        weight: newWeight,
      });
      if (!res) {
        return;
      }
    }
  };

  beginCompositionWeightReconciliation = async (addCodes, removeCodes) => {
    const { delta, hasKnown } = await this.computeNetWeightDeltaFromCodes(
      addCodes,
      removeCodes,
    );
    const snapshot = hasKnown
      ? await this.captureParentWeightChain(
          this.aggregationCollection.aggr_gtin,
        )
      : [];
    return { delta, hasKnown, snapshot };
  };

  finishCompositionWeightReconciliation = async reconciliation => {
    const { delta, hasKnown, snapshot } = reconciliation;
    if (!hasKnown || !snapshot?.length) {
      return;
    }
    await this.applyWeightDeltaToChainSnapshot(snapshot, delta);
  };

  updateWeightAggr = async (dm_id, parent_id, increment) => {
    if (state.checkVersionServer('1047')) return;
    // 1. Получаем объект, чей вес является эталоном для изменения
    let code = null;
    if (this?.aggregationCollection?.level === 0) {
      code = await apiRequest.dmInfo(dm_id);
    } else {
      code = await apiRequest.getAggregationID(dm_id);
    }
    const deltaWeight = resolveDeltaWeightFromCode(code, dm_id);
    if (deltaWeight === null || Number.isNaN(deltaWeight)) {
      return;
    }
    const visited = new Set();
    // 2. Запускаем внутреннюю рекурсивную функцию для прохода по дереву вверх
    const updateChain = async currentParentId => {
      if (!currentParentId) {
        return;
      }
      const parent = await apiRequest.getAggregationID(currentParentId);
      if (!parent?.unit_id) {
        return;
      }
      if (visited.has(parent.unit_id)) {
        return;
      }
      visited.add(parent.unit_id);

      const baseWeight = toNonNegativeInteger(parent.weight);
      if (baseWeight === null) {
        return;
      }
      const newWeight = increment
        ? baseWeight + deltaWeight
        : baseWeight - deltaWeight;
      if (!Number.isInteger(newWeight) || newWeight < 0) {
        return;
      }
      const res = await apiRequest.upDateAggregationID(parent.unit_id, {
        weight: newWeight,
      });
      if (res) {
        const updatedParent = await apiRequest.getAggregationID(parent.unit_id);
        const nextParentId = getNextParentId(updatedParent);
        if (nextParentId) {
          await updateChain(nextParentId);
        }
      }
    };
    // Запуск цепочки обновлений для первого родителя
    await updateChain(parent_id);
  };

  checkLifeCodeKigu = async code => {
    const res = await apiRequest.getAggregationID(
      code.replace(state.reg_x_tail, ''),
    );
    if (res) {
      const lifeCode = await state.checkLifeCode(
        this.all_product.pg_name,
        res.emission_date,
      );
      if (lifeCode === 'expired') {
        state.setScanAllowed(true);
        this.setParameters('data_kigu', null);
        state.visibleMessageServer(false, `Срок жизни кода истёк!`);
        return lifeCode;
      }
    }
  };
}

export default new stateAggregation();
