import axios from 'axios';
import { createHash } from 'react-native-quick-crypto';
import { error, tasksGreen } from '../../../style/var_style';
import checkDm from '../../agregation/check.dm';
import { shouldUseGroupParentForBuild } from '../../agregation/aggregationBuild.utils';
import stateDebug from '../../test/state.debug';
import async_state from '../state/async_state';
import auto_test_settings from '../state/auto_test_settings';
import state from '../state/state';
import state_aggregation from '../state/state_aggregation';
import state_sets from '../state/state_sets';
import state_debug from '../state/state_debug';
import state_printing from '../state/state_printing';
import state_scan_code from '../state/state_scan_code';
import state_structure_dm from '../state/state_structure_dm';
import state_version from '../state/state_version';
import state_write_off from '../state/state_write_off';
import { req, reqAggr, reqPrinter, reqWithoutV2 } from './api.config';
import {
  buildDefectsVUpdate,
  createWithDefectCountLock,
} from './defectCountLock';

const PRINTER_TIMEOUT_MSG =
  'Ответ от принтера не получен. Возможные ошибки: 1. Принтер выключен. 2. На принтере отсутствует подключение к локальной сети';

const getPrinterServerErrorMessage = (responseData, defaultMsg) => {
  const raw = responseData?.message;
  if (raw && String(raw).includes('timed out')) {
    return PRINTER_TIMEOUT_MSG;
  }
  if (raw) {
    return String(raw);
  }
  return defaultMsg;
};

const buildFullKiguCode = (baseCode, aggrRecord) => {
  if (!aggrRecord) {
    return baseCode;
  }
  if (aggrRecord.dm_93 !== '' && aggrRecord.dm_93 !== null) {
    return `${baseCode}\x1D${aggrRecord.dm_93}`;
  }
  const dm_91 =
    aggrRecord.dm_91?.length === 6 &&
    aggrRecord.dm_91?.length !== '' &&
    aggrRecord.dm_91 !== null
      ? aggrRecord.dm_91
      : aggrRecord.dm_91?.length !== 6 &&
        aggrRecord.dm_91 !== '' &&
        aggrRecord.dm_91 !== null
      ? `91${aggrRecord.dm_91}`
      : null;
  const dm_92 =
    aggrRecord.dm_92?.length === 6 &&
    aggrRecord.dm_92?.length !== '' &&
    aggrRecord.dm_92 !== null
      ? aggrRecord.dm_92
      : aggrRecord.dm_92?.length !== 6 &&
        aggrRecord.dm_92 !== '' &&
        aggrRecord.dm_92 !== null
      ? `92${aggrRecord.dm_92}`
      : null;
  if (dm_91 && dm_92) {
    return `${baseCode}\x1D${dm_91}\x1D${dm_92}`;
  }
  return baseCode;
};

class apiRequest {
  defectCountQueues = new Map();

  withDefectCountLock = createWithDefectCountLock(this.defectCountQueues);

  serverInfo = async () => {
    try {
      const res = await axios(
        `http://${async_state.server}:${async_state.port}/info`,
      );
      if (res) {
        const serverVersion = res.data.dmc_version.replace(/[^0-9]/g, '');
        state.setParameters('version_server', serverVersion);
        if (serverVersion < 10460058) {
          state.visibleMessageServer(
            true,
            `Внимание! Версия Server DMC ${res.data.dmc_version}. Для корректной работы рекомендуется обновить Server DMC на актуальную версию`,
            'warn',
          );
        }
      } else {
        console.error('Не удалось получить версию сервера DMC');
      }
    } catch (e) {
      console.error(e?.response?.data);
    }
  };

  testServer = async () => {
    try {
      const res = await req('dmc_db_version', { timeout: 2000 });
      return res.data.success;
    } catch (e) {
      return false;
    }
  };

  allDMinTask = async () => {
    try {
      const res = await req(
        `dm/?size=${6000}&number=0&taskid=${stateDebug.test_taskid}`,
      );
      if (res.status === 200) {
        return res.data.data.response;
      }
    } catch (e) {
      console.error(e?.response?.data);
    }
  };

  dmInfo = async dm => {
    try {
      const res = await req(`dm/dm?dm_id=${encodeURIComponent(dm)}`);
      if (res) {
        return res.data.data;
      }
    } catch (e) {
      console.error(e?.response?.data);
    }
  };

  getGtin = async gtin => {
    try {
      const res = await req(`products/${gtin}`);
      return res.data.data;
    } catch (e) {
      console.error(e?.response?.data);
    }
  };

  getPrintTemplatesList = async () => {
    try {
      const size = 50;
      let number = 0;
      let allTemplates = [];
      let hasMore = true;

      while (hasMore) {
        const res = await req(`print_templates/?size=${size}&number=${number}`);
        const pageData = res.data?.data?.response || [];

        allTemplates = [...allTemplates, ...pageData];

        // Прерываем цикл, если сервер вернул пустую страницу или меньше элементов, чем размер страницы
        if (pageData.length < size) {
          hasMore = false;
        } else {
          number++;
        }
      }

      return allTemplates;
    } catch (e) {
      console.error(
        'Ошибка получения списка шаблонов печати',
        e?.response?.data,
      );
      return []; // Лучше возвращать пустой массив при ошибке, чтобы вызывающий код не ломался
    }
  };

  getPrintTemplates = async id_template => {
    try {
      const res = await req(`print_templates/${id_template}`);
      return res.data.data.template;
    } catch (e) {
      console.error(e?.response?.data);
    }
  };

  getLine = async id_line => {
    try {
      const res = await req(`lines/get_line/${id_line}`);
      if (res) {
        return res.data['data'];
      }
    } catch (e) {
      console.error(e?.response?.data);
    }
  };

  getAllTasks = async (countPage, size, statuses, view) => {
    try {
      const allManualLine = await req(
        'lines/?size=100&number=0&is_manual=True',
      );
      const resManualLine = JSON.parse(allManualLine.request._response).data
        .response;
      let lines = '';
      resManualLine.map(line => {
        lines += `lines=${line.lineid}&`;
      });
      let res = null;
      console.log(
        '!state.version_server',
        state.version_server,
        String(state.version_server).includes('1047'),
      );
      if (!String(state.version_server).includes('1047')) {
        res = await req(
          `tasks/unified_query?size=${size}&number=${countPage}&${lines}${statuses}`,
        );
      } else {
        res = await req(
          `tasks/list?${lines}${statuses}&size=${size}&number=${countPage}&view=${view}`,
        );
      }

      //tasks/list?lines=-2&statuses=60&statuses=61&size=3&number=0&view=full
      if (res) {
        console.log(res.data['data']['response']);
        return res.data['data']['response'];
      }
    } catch (e) {
      console.error(e?.response?.data);
    }
  };

  getAllTasksSets = async countPage => {
    try {
      const res = await req(
        `tasks/unified_query?size=5&number=${countPage}&statuses=60&statuses=61`,
      );
      if (res) {
        return res.data['data']['response'];
      }
    } catch (e) {
      console.error('getAllTasksSets error', e?.response?.data);
    }
  };

  getSetCount = async gtin => {
    try {
      const res = await req(`set_contents/${gtin}`);
      return res.data.data;
    } catch (e) {
      console.error(e?.response?.data);
    }
  };

  getAllTasksCreateAggregate = async url => {
    try {
      const res = await req(`tasks/unified_query${url}`);
      if (res) {
      }
      if (res.status === 200) {
        return res.data['data']['response'];
      }
    } catch (e) {
      console.error('getAllTasksCreateAggregate', e?.response?.data);
    }
  };

  getTask = async task => {
    try {
      let res = null;
      if (String(state.version_server).includes('1047')) {
        res = await req(`tasks/list?tasks=${task}&view=card`);
      } else {
        res = await req(`tasks/unified_query?tasks=${task}`);
      }
      if (res.status === 200) {
        return res.data.data.response[0];
      } else {
        console.error('Не удалось получить задание');
      }
    } catch (e) {
      console.error('getTask', e?.response?.data);
    }
  };

  getCrptOrganization = async crpt_inn => {
    try {
      const res = await req(
        `crpt_organizations/${encodeURIComponent(crpt_inn)}`,
      );
      if (res) {
        return res.data.data.thumbprint;
      }
    } catch (e) {
      console.error(e?.response?.data);
    }
  };

  checkCountDM = async task => {
    const res = await req(`task_count_data/${task}`);
    if (res) {
      return res.data.data;
    }
  };

  checkCountAggr = async (task, lvl) => {
    try {
      const res = await req(`task_aggr_count_data/${task}`);
      if (res) {
        const requestedLevel =
          lvl ?? state_aggregation.aggregationCollection.level;

        return res.data.data.response.find(
          item => Number(item.level) === Number(requestedLevel),
        );
      }
    } catch (e) {
      console.error(e?.response?.data);
    }
  };

  updateCountAggrPrinting = async lvl => {
    const count = await this.checkCountAggr(
      state_aggregation.aggregationCollection.task,
    );
    if (count && !async_state.aggr_tipografiya) {
      this.patchAggrCount({ printed: count.printed + 1 }, lvl);
    }
  };

  patchDM = async (_dm_id, obj, event, task, cachedDmInfo = null) => {
    let dm_id = _dm_id;
    // if (
    //   (dm_id.length === 20 && obj.aggregate) ||
    //   (dm_id.length === 18 && obj.aggregate)
    // ) {
    //   const checkSSCCDM = this.getAggregationID(dm_id);
    //   if (checkSSCCDM.status === 200) {
    //     dm_id = checkSSCCDM.unit_id;
    //   } else {
    //     console.error('patchDM, проверка checkSSCCDM', checkSSCCDM);
    //   }
    // }
    try {
      const resDm = cachedDmInfo ?? (await this.dmInfo(dm_id));
      const res = await req.patch(
        `dm/dm?dm_id=${encodeURIComponent(dm_id)}`,
        obj,
      );
      if (res) {
        state.setParamrtersRetry('modal', false);
      }
      if (res.status === 200 && event === 'verified') {
        await this.updateCountTask(task, {
          verified: state.count_verification + 1,
        });
        state.countIncrementVerification();
      }
      if (res.status === 200 && event === 'defects') {
        await this.withDefectCountLock(task, async () => {
          const resCount = await this.checkCountDM(task);
          if (resCount) {
            await this.updateCountTask(task, {
              defects: resCount.defects + 1,
            });
          }
        });
      }
      if (res.status === 200 && event === 'defects_v') {
        console.log(`Отбракован ${dm_id}. Задания ${task}`);
        await this.withDefectCountLock(task, async () => {
          const resCount = await this.checkCountDM(task);
          if (resCount) {
            await this.updateCountTask(task, buildDefectsVUpdate(resCount));
            const hasAggregate =
              resDm?.aggregate !== null &&
              resDm?.aggregate !== '' &&
              resDm?.aggregate !== undefined;
            const weightNum = Number(resDm?.weight);
            if (
              !hasAggregate &&
              resDm?.weight != null &&
              resDm?.weight !== '' &&
              !Number.isNaN(weightNum)
            ) {
              await this.updateCountTask(task, {
                verified_in_measure_units:
                  resCount.verified_in_measure_units - weightNum,
              });
            }
          }
        });
        if (resDm?.aggregate) {
          await this.decrementWeigth(resDm);
        }
      }
      if (res.status === 200 && event === 'drop') {
        console.log(
          `Код ${dm_id} изъят из агрегата. Из агрегата ${state_aggregation.aggregationCollection.aggr_gtin}`,
        );
      }
      // await state_debug.addRowDebugAction(
      //   `Изменение кода ${encodeURIComponent(dm_id)}.`,
      //   `Данные переданые на сервер ${JSON.stringify(
      //     res.config.data,
      //   )}. Данные ответа с сервер ${JSON.stringify(res.data)}`,
      //   tasksGreen,
      // );
      return res.status;
    } catch (e) {
      console.error('patchDM', e?.response?.data);
      if (event === 'verified') {
        state.setParamrtersRetry('messages', [
          'Ошибка при попытке сериализовать КМ',
          'проверьте наличие интернет соединения и доступность до сервера',
        ]);
        state.setParamrtersRetry('modal', true);
      }

      state.setScanAllowed(true);
    }
  };

  patchDMGroup = async (codes, task, obj, event) => {
    for (const code of codes) {
      await this.patchDM(code.dm, obj, event, task);
    }
  };

  patchAggrCount = async (obj, parent) => {
    try {
      const res = await req.patch(
        `task_aggr_count_data/?taskid=${
          state_aggregation.aggregationCollection.task
        }&level=${
          parent !== 1 && state_aggregation.type_aggretion === 'serialization'
            ? state_aggregation.aggregationCollection.level
            : parent === 1 &&
              state_aggregation.type_aggretion === 'serialization'
            ? 1
            : state_aggregation.aggregationCollection.level
        }`,
        obj,
      );
      if (res.status === 200) {
        return res;
      }
    } catch (e) {
      console.error(e?.response?.data);
    }
  };

  postDM = async obj => {
    try {
      const res = await req.post('dm', {
        emission_date: new Date().toISOString().replace(/\.\d{3}Z$/, ''),
        ...obj,
      });
      if (res) {
        return res.data.data;
      }
    } catch (e) {
      console.error(e?.response?.data);
    }
  };

  patchListDM = async (obj, event) => {
    try {
      for (const code of obj.list_code) {
        await this.patchDM(
          code,
          { aggregate: null },
          event,
          state_aggregation.aggregationCollection.task,
        );
        await new Promise(resolve => setTimeout(resolve, 300));
      }
    } catch (e) {
      console.error(e?.response?.data);
    }
  };

  updateCountTask = async (taskid, obj) => {
    try {
      await req.patch(`task_count_data/${taskid}`, obj);
    } catch (e) {
      console.error('patchDM', e?.response?.data, taskid, obj);
    }
  };

  updateTask = async (taskid, obj) => {
    try {
      await req.patch(`tasks/${taskid}`, obj);
    } catch (e) {
      console.error(e?.response?.data);
    }
  };

  getFactoryID = async () => {
    try {
      const res = await req('factory_numbers');
      if (res) {
        return res.data.data.response;
      }
    } catch (e) {
      console.error(e?.response?.data);
    }
  };

  getAggregateList = async agrid => {
    try {
      let number = 0;
      let allList = [];
      let hasMore = true;
      let ssccFlag = false;

      while (hasMore) {
        if (!ssccFlag) {
          // Обычный запрос
          const res = await req(
            `dm?size=${state.size_response}&aggregate=${encodeURIComponent(
              agrid,
            )}&number=${number}`,
          );

          const pageData = res?.data?.data?.response || [];

          // ТРИГГЕР: Если на САМОЙ ПЕРВОЙ странице пусто, переключаемся на SSCC и сбрасываем цикл
          if (number === 0 && pageData.length === 0) {
            ssccFlag = true;
            continue; // Переходим на следующую итерацию while уже с ssccFlag = true
          }

          // Если данные есть, наполняем массив
          allList = [...allList, ...pageData];

          // Управляем пагинацией обычного запроса
          if (pageData.length < state.size_response) {
            hasMore = false;
          } else {
            number++;
          }
        } else {
          // Запрос с вариацией SSCC кода
          const res = await this.mutationSSCCCode(
            agrid,
            `dm?size=${state.size_response}&number=${number}&aggregate`,
            'get',
          );

          const pageData = res?.response || [];

          // Если и SSCC запрос ничего не вернул (или страницы кончились), завершаем
          if (pageData.length === 0) {
            hasMore = false;
            break;
          }

          allList = [...allList, ...pageData];

          // Управляем пагинацией SSCC запроса
          if (pageData.length < state.size_response) {
            hasMore = false;
          } else {
            number++;
          }
        }
      }

      return allList;
    } catch (e) {
      console.error(
        'Ошибка получения списка вложений для агрегата 0 уровня',
        e?.response?.data,
      );
      return []; // Возвращаем пустой массив, чтобы не падал UI
    }
  };

  getAllAggregates = async agrid => {
    try {
      let number = 0;
      let allList = [];
      let hasMore = true;
      let ssccFlag = false;

      while (hasMore) {
        if (!ssccFlag) {
          // Обычный запрос
          const res = await req(
            `aggregate/?size=${
              state.size_response
            }&number=${number}&parent_id=${encodeURIComponent(agrid)}`,
          );

          const pageData = res?.data?.data?.response || [];

          // ТРИГГЕР: Если на САМОЙ ПЕРВОЙ странице пусто, переключаемся на SSCC и сбрасываем цикл
          if (number === 0 && pageData.length === 0) {
            ssccFlag = true;
            // Меняем размер страницы, как в вашем исходном коде для SSCC-сценария
            // state.setParameters('size_response', 500);
            continue;
          }

          // Если данные есть, наполняем массив
          allList = [...allList, ...pageData];

          // Управляем пагинацией обычного запроса
          if (pageData.length < state.size_response) {
            hasMore = false;
          } else {
            number++;
          }
        } else {
          // Запрос с вариацией SSCC кода
          const res = await this.mutationSSCCCode(
            agrid,
            `aggregate/?size=${state.size_response}&number=${number}&parent_id`,
            'get',
          );

          const pageData = res?.response || [];

          // Если и SSCC запрос ничего не вернул (или страницы кончились), завершаем
          if (pageData.length === 0) {
            hasMore = false;
            break;
          }

          allList = [...allList, ...pageData];

          // Управляем пагинацией SSCC запроса
          if (pageData.length < state.size_response) {
            hasMore = false;
          } else {
            number++;
          }
        }
      }

      return allList;
    } catch (e) {
      console.error('Ошибка в getAllAggregates:', e?.response?.data);
      return []; // Возвращаем пустой массив, чтобы не падал UI
    }
  };

  getAllAggregatesInTask = async taskid => {
    try {
      const res = await req(
        `aggregate/?size=${state.size_response}&taskid=${taskid}`,
      );
      if (res.status === 200) {
        return res.data.data.response;
      }
    } catch (e) {
      console.error(e?.response?.data);
    }
  };

  mutationSSCCCode = async (id, url, method) => {
    try {
      if (state_aggregation.reg_x_sscc18.test(id)) {
        const resAggr = await req[method](`${url}=00${encodeURIComponent(id)}`);
        if (resAggr) {
          state_aggregation.setParameters('aggr_00', resAggr.data.data.unit_id);
          return resAggr.data.data;
        }
      } else if (state_aggregation.reg_x_sscc20.test(id)) {
        const resAggr = await req(
          `${url}=${encodeURIComponent(id.replace(/^00/, ''))}`,
        );

        if (resAggr) {
          state_aggregation.setParameters('aggr_00', resAggr.data.data.unit_id);

          return resAggr.data.data;
        }
      } else return undefined;
    } catch (e) {
      console.log('Проверка на разные варианты SSCC', e);
    }
  };

  getAggregationID = async id => {
    try {
      const resAggr = await req(
        `aggregate/unit_id?unit_id=${encodeURIComponent(id)}`,
      );
      if (resAggr.status === 200) {
        return resAggr.data.data;
      } else {
        return undefined;
      }
    } catch (e) {
      // if (
      //   state_aggregation.type_aggretion !== 'new' &&
      //   state_aggregation.type_aggretion !== 'serialization' &&
      //   state_aggregation.type_aggretion !== 'dm_info'
      // ) {
      if (e?.status === 404) {
        const result = await this.mutationSSCCCode(
          id,
          'aggregate/unit_id?unit_id',
          'get',
        );

        return result;
      }
      console.error(
        'getAggregationID ошибка получения информации по агрегату',
        e?.response?.data,
      );
      // }
    }
  };

  decrementWeigth = async resID => {
    try {
      state_aggregation.aggregationCollection.task = resID.taskid;
      const resCount = await this.checkCountAggr(resID.taskid);
      if (!resCount) {
        return;
      }
      // Если у агрегата есть родитель и нужно вычесть вес у родителя
      const parent_id = resID.parent_id ? resID.parent_id : resID.aggregate;
      if (parent_id !== null && parent_id !== '' && parent_id !== undefined) {
        const resParentID = await req(
          `aggregate/unit_id?unit_id=${encodeURIComponent(parent_id)}`,
        );
        if (resParentID) {
          await req.patch(
            `aggregate/unit_id?unit_id=${encodeURIComponent(parent_id)}`,
            { weight: resParentID.data.data.weight - resID.weight },
          );
        }
      } //

      // Вычитаем счётчики task_aggr_count_data
      // Вычитаем счётчики task_count_data
      await this.updateCountTask(resID.taskid, {
        verified_in_measure_units:
          resCount.verified_in_measure_units - resID.weight,
      });

      await this.patchAggrCount({
        verified_in_measure_units:
          resCount.verified_in_measure_units - resID.weight,
      });
      return resCount;
    } catch (e) {
      console.error('decrementWeigth', e?.response?.data);
    }
  };

  upDateAggregationID = async (id, _obj, count) => {
    try {
      const _lvl =
        state_aggregation.aggregationCollection.level > 0
          ? state_aggregation.aggregationCollection.level
          : undefined;
      let obj = _obj;
      const resID = await this.getAggregationID(id);
      if (
        obj.parent_id &&
        (state_aggregation.reg_x_sscc20.test(obj.parent_id) ||
          state_aggregation.reg_x_sscc18.test(obj.parent_id))
      ) {
        const parentID = await this.getAggregationID(obj.parent_id);
        if (parentID) {
          obj.parent_id = parentID.unit_id;
        }
      }

      if (resID) {
        const res = await req.patch(
          `aggregate/unit_id?unit_id=${encodeURIComponent(resID.unit_id)}`,
          obj,
        );
        if (res.status === 200) {
          if (obj.status === 50 && count) {
            const resCount = await this.decrementWeigth(resID);
            if (resCount) {
              await this.patchAggrCount(
                {
                  verified: resCount.verified - (!count ? 1 : count),
                  defects: resCount.defects + (!count ? 1 : count),
                },
                _lvl,
              );
            }
          }
        }

        await state_debug.addRowDebugAction(
          `Изменение кода ${encodeURIComponent(
            state_aggregation.aggr_00 === null ? id : state_aggregation.aggr_00,
          )}.`,
          `Передаваемый объект ${obj} Данные ответа с сервера (полные) ${JSON.stringify(
            res,
          )}`,
          tasksGreen,
        );
        return res.status === 200;
      }
      return false;
    } catch (e) {
      console.error('upDateAggregationID', e?.response?.data);
      state_debug.addRowDebugAction(
        `Отбраковка`,
        `Ошибка приложения - ${e?.response?.data}`,
        JSON.stringify(error),
      );
      return false;
    }
  };

  upDateAggregationIDGroup = async (codes, value) => {
    for (const code of codes) {
      await this.upDateAggregationID(code.dm, { parent_id: value });
    }
  };

  upDateAggregationList = async obj => {
    try {
      for (const code of obj.list_code) {
        await this.upDateAggregationID(code, { parent_id: null }, 0);
        await new Promise(resolve => setTimeout(resolve, 300));
      }
    } catch (e) {
      console.error(e);
    }
  };

  // отбраковка всей цепочки
  deffectedAggregate = async (code, discard_dm) => {
    try {
      const res = await req.delete(
        `aggregate/unit_id?unit_id=${encodeURIComponent(
          code,
        )}&discard_dm=${discard_dm}`,
      );
      if (res.status === 200) {
        return res.data.data;
      } else {
        return false;
      }
    } catch (e) {
      console.error(e?.response?.data);
    }
  };

  getAggregateLevel = async agrid => {
    if (!state_aggregation.request_is_resolved || !agrid) {
      return;
    }
    state_aggregation.setParameters('request_is_resolved', false);
    try {
      const res = await this.getAggregationID(agrid);
      console.log('Получен агрегат', res);
      if (res === undefined) {
        const freeDM = await this.dmInfo(agrid);

        if (JSON.stringify(freeDM) === '{}') {
          return null;
        } else {
          if (freeDM.status === 50) {
            state.visibleMessageServer(
              true,
              `КМ ${freeDM.dm} помечен как брак.`,
            );

            return null;
          }
          if (
            state_aggregation.type_aggretion === 'new' &&
            freeDM.aggregate !== null &&
            freeDM.aggregate !== '' &&
            !checkDm.checkPreaggr(freeDM)
          ) {
            return null;
          }

          return freeDM;
        }
      } else {
        if (
          state_aggregation.type_aggretion === 'new' &&
          res.parent_id !== null
        ) {
          return null;
        }

        return res;
      }
    } catch (e) {
      console.error(e);
    }
  };

  // Генерация кодо агрегации
  codegenAggrDmc = async lvl => {
    try {
      const res = await reqAggr.post(
        `codegen/dmc?aggregation_level=${lvl}&product_gtin=${state_aggregation.aggregationCollection.gtin}&line_id=${state_aggregation.aggregationCollection.line}`,
      );
      if (res) {
        return res.data['data'].code;
      }
    } catch (e) {
      console.error(e);
    }
  };

  codegenAggrDmcTestPort = async () => {
    try {
      const res = await reqAggr.post(
        `codegen/dmc?aggregation_level=${0}&product_gtin=${0}&line_id=${0}`,
        null,
        { timeout: 3000 },
      );
      return res.data.success;
    } catch (e) {
      console.error(e?.response?.data);
      return false;
    }
  };

  codegenAggrSscc = async (lvl, glnBoolean) => {
    try {
      let gln = '';
      if (glnBoolean === 5) {
        gln = await this.getCrptOrganization(
          state_aggregation.aggregationCollection.crpt_inn,
        );
      }
      const res = await reqAggr.post(
        `codegen/sscc?aggregation_level=${lvl}${
          glnBoolean === 2 ? '' : '&gln=' + gln
        }&task_id=${state_aggregation.aggregationCollection.task}`,
      );
      if (res) {
        console.log(
          `SSCC код ${
            !glnBoolean === 5 ? 'общий (без GLN)' : 'по GLN организации'
          }`,
          gln,
        );
        if (res.data?.from_db) {
          state_aggregation.setParameters('sscc_from_db', true);
        } else {
          state_aggregation.setParameters('sscc_from_db', false);
        }
        return state_scan_code.checkSSCC(res.data['data'].code);
      }
    } catch (e) {
      console.error(e);
    }
  };

  codegenAggrKigu = async () => {
    if (state_aggregation.data_kigu !== null) {
      return state_aggregation.data_kigu;
    }
    let kiguIsLife = false;
    try {
      let res = null;

      while (!kiguIsLife) {
        res = await reqAggr.post(
          `codegen/kigu?task_id=${state_aggregation.aggregationCollection.task}`,
        );
        if (!res) return null;
        const baseCode = res.data.data.code;
        const lifeCode = await state_aggregation.checkLifeCodeKigu(baseCode);
        if (lifeCode === 'expired') {
          continue;
        }

        const aggrRecord = await this.getAggregationID(baseCode);
        const fullCode = buildFullKiguCode(baseCode, aggrRecord);
        const identifyResult = state_structure_dm.identifyCode(fullCode, {
          dbKind: 'aggregate',
          task: state_aggregation.tasks,
        });
        if (identifyResult.valid === false || identifyResult.error) {
          state.visibleMessageServer(
            true,
            identifyResult.error || 'Невалидная структура КИГУ',
          );
          continue;
        }

        state.setParameters('server_msg_modal', false);
        kiguIsLife = true;
      }
      if (res) {
        state_aggregation.setParameters('data_kigu', res.data.data.code);
        this.updateCountAggrPrinting(
          state_aggregation.aggregationCollection.level,
        );
        return res.data.data.code;
      }
    } catch (e) {
      kiguIsLife = true;
      if (e.status === 404) {
        state.visibleMessageServer(
          true,
          'Нет подходящих КИГУ в БД для этого задания',
        );
        return { status: 404 };
      }
    }
  };

  codegenAggrKitu = async () => {
    try {
      const gtin = state_aggregation.getAggrGTIN();
      const countCode = await this.checkCountAggr(
        state_aggregation.aggregationCollection.task,
        state_aggregation.aggregationCollection.level,
      );
      const res = await reqAggr.post(
        `codegen/kitu?gtin=${gtin}&mandate=${state_aggregation.aggregationCollection.mandate}&number=${countCode.verified}`,
      );
      if (res) {
        return res.data['data'].code;
      }
    } catch (e) {
      console.error(e?.response?.data);
    }
  };

  codegenAggrKituAlt1 = async () => {
    try {
      const gtin = state_aggregation.getAggrGTIN();
      const res = await reqAggr.post(
        `codegen/kitu_alt1?gtin=${gtin}&mandate=${state_aggregation.aggregationCollection.mandate}&expdate=${state_aggregation.aggregationCollection.expiration_date}`,
      );
      if (res) {
        return res.data['data'].code;
      }
    } catch (e) {
      console.error(e?.response?.data);
    }
  };

  codegenAggrKituAlt2 = async () => {
    try {
      const gtin = state_aggregation.getAggrGTIN();
      const res = await reqAggr.post(
        `codegen/kitu_alt2?gtin=${gtin}&mandate=${state_aggregation.aggregationCollection.mandate}`,
      );
      if (res) {
        return res.data['data'].code;
      }
    } catch (e) {
      console.error(e?.response?.data);
    }
  };
  codegenAggrKituAlt3 = async () => {
    try {
      const gtin = state_aggregation.getAggrGTIN();
      const res = await reqAggr.post(
        `codegen/kitu_alt3?gtin=${gtin}&mandate=${state_aggregation.aggregationCollection.mandate}`,
      );
      if (res) {
        return res.data['data'].code;
      }
    } catch (e) {
      console.error(e?.response?.data);
    }
  };

  getInitialCode = async () => {
    try {
      const res = await req(
        `aggregate/initial_code?taskid=${state_aggregation.aggregationCollection.task}&level=${state_aggregation.aggregationCollection.level}`,
      );
      if (res) {
        return res.data.data.response.length + 1;
      }
    } catch (e) {
      console.error('getInitialCode', e?.response?.data);
    }
  };

  codegenAggrBelarus = async (lvl, nogs) => {
    const number = await this.getInitialCode();
    try {
      if (number) {
        const res = await reqAggr.post(
          `codegen/belarus?gtin=${state_aggregation.aggregationCollection.gtin}&mandate=${state_aggregation.aggregationCollection.mandate}&level=${lvl}&number=${number}&size=${state_aggregation.aggregationCollection.size}&shift_number=${state_aggregation.aggregationCollection.shift_number}&task_id=${state_aggregation.aggregationCollection.task}&nogs=${nogs}`,
        );
        if (res) {
          return res.data['data'].code;
        }
      }
    } catch (e) {
      console.error(e?.response?.data);
    }
  };

  tsdPrinting = async print => {
    try {
      console.log(
        `Отправка на печать`,
        `api печати: url - ${async_state.server}, порт - ${
          async_state.port_print_station
        }, концигурация принтера - ${JSON.stringify(print)}`,
      );
      state_debug.addRowDebugAction(
        `Отправка на печать`,
        `api печати: url - ${async_state.server}, порт - ${
          async_state.port_print_station
        }, концигурация принтера - ${JSON.stringify(print)}`,
        tasksGreen,
      );
      if (
        state_aggregation.aggregationCollection.printing_date.template_str
          .template === 'false'
      ) {
        return state.visibleMessageServer(
          false,
          'Шаблон не найден! Проверьте настройки линии, а так же наличия шаблона в базе станции печати',
        );
      }
      if (!state.printing_in_progress) {
        return;
      }
      const host = print?.setting_printer?.host;
      if (host == null || String(host).trim() === '') {
        state.visibleMessageServer(false, 'Нет связи с принтером', 'error');
        return;
      }
      const res = await reqPrinter.post('printing', print);
      if (res) {
        state_debug.addRowDebugAction(
          `Печать`,
          `api печати: url - ${async_state.server}, порт - ${
            async_state.port_print_station
          }, концигурация принтера - ${JSON.stringify(print)}`,
          tasksGreen,
        );

        return res;
      }
    } catch (e) {
      if (axios.isAxiosError(e)) {
        const err = e.toJSON();

        console.error(' errrrrrr', err, e.request._response);
        if (err.status === 404) {
          state.visibleMessageServer(true, 'Ошибка! 404');
          return;
        } else if (err.status === 422) {
          state.visibleMessageServer(
            true,
            `Ошибка печати! Переданы некорректные параметры печати!`,
            'error',
          );
          state_debug.addRowDebugAction(
            `Печать`,
            `Ошибка при печати: ${String(e.request._response)}`,
            error,
          );
          state.visibleMessageServer(false, String(e.request._response));
        } else if (err.message === 'Network Error') {
          // 'Печать невозможна! Убедитесь, установлен ли у вас редактор этикеток DMC!',
          state.visibleMessageServer(false, 'printing Network Error');
        } else {
          state.visibleMessageServer(true, String(e.request._response));
        }
        state_debug.addRowDebugAction(
          `Печать`,
          `api печати: url - ${async_state.server}, порт - ${async_state.port_print_station}, концигурация принтера - ${print}, ответ от сервера - ${e.request._response.message}`,
          error,
        );
      }
    } finally {
      state.setPrintingInProgress(false);
    }
  };

  //новая не в ней
  postAggregation = async parent => {
    if (async_state.aggr_tipografiya) {
      const scanned = state_scan_code.scan_dm.replace(state.reg_x_tail, '');
      if (!scanned) {
        console.error('postAggregation: scan_dm пуст в типографском режиме');
        return;
      }
      state_aggregation.aggregationCollection.aggr_dm = state_scan_code.scan_dm;
    }

    const aggr = state_aggregation.aggregationCollection.aggr_dm.replace(
      state.reg_x_tail,
      '',
    );
    const numberTail91 = String(
      state_aggregation.aggregationCollection.aggr_dm.match(/91.*/),
    );
    const numberTail92 = String(
      state_aggregation.aggregationCollection.aggr_dm.match(/92.*/),
    );
    const numberTail93 = String(
      state_aggregation.aggregationCollection.aggr_dm.match(/93.*/),
    );
    // const numberTail3103 = String(
    //   state_aggregation.aggregationCollection.aggr_dm.match(/3103.*/),
    // );
    const checkAggrIDinBD = await this.getAggregationID(aggr);
    const typeAggregate =
      parent === 1 && state_aggregation.type_aggretion === 'serialization'
        ? 'ser1'
        : parent !== 1 && state_aggregation.type_aggretion === 'serialization'
        ? 'ser0'
        : 'aggr';
    if (checkAggrIDinBD) {
      const dm_91 =
        checkAggrIDinBD.dm_91?.length === 8 &&
        checkAggrIDinBD.dm_91?.length !== '' &&
        checkAggrIDinBD.dm_91 !== null
          ? checkAggrIDinBD.dm_91
          : checkAggrIDinBD.dm_91?.length !== 6 &&
            checkAggrIDinBD.dm_91 !== '' &&
            checkAggrIDinBD.dm_91 !== null
          ? `91${checkAggrIDinBD.dm_91}`
          : null;
      const dm_92 =
        checkAggrIDinBD.dm_92?.length === 46 &&
        checkAggrIDinBD.dm_92?.length !== '' &&
        checkAggrIDinBD.dm_92 !== null
          ? checkAggrIDinBD.dm_92
          : checkAggrIDinBD.dm_92?.length === 44 &&
            checkAggrIDinBD.dm_92 !== '' &&
            checkAggrIDinBD.dm_92 !== null
          ? `92${checkAggrIDinBD.dm_92}`
          : null;
      try {
        if (!async_state.aggr_tipografiya) {
          state_aggregation.aggregationCollection.aggr_dm =
            checkAggrIDinBD.unit_id;
        }

        const weight =
          parent === 1 && state_aggregation.type_aggretion === 'serialization'
            ? state_aggregation.weight_parent
            : state_aggregation.weight;

        const data = {
          status: 30,
          number_in_task:
            typeAggregate === 'ser1'
              ? state_aggregation.structure_list_aggregation[1].verified + 1
              : typeAggregate === 'ser0'
              ? state_aggregation.structure_list_aggregation[0].verified + 1
              : state_aggregation.structure_list_aggregation[
                  state_aggregation.aggregationCollection.level
                ].verified + 1,
        };

        if (weight !== 0) {
          data.weight = weight;
        }
        if (dm_91 != null) data.dm_91 = dm_91;
        if (dm_92 != null) data.dm_92 = dm_92;
        if (async_state.aggr_tipografiya) {
          console.log(
            `Отсканирован типографский агрегат ${state_aggregation.aggregationCollection.aggr_dm}`,
          );
          data.taskid = state_aggregation.aggregationCollection.task;
        } else {
          console.log(
            `Получен агрегат из БД ${state_aggregation.aggregationCollection.aggr_dm}`,
          );
        }

        await this.upDateAggregationID(checkAggrIDinBD.unit_id, data);
      } catch (e) {
        console.error('Ошибка изменения кода агрегата', e, e?.response?.data);
      }
    } else {
      try {
        const dateZ = new Date();
        const dateString = JSON.stringify(dateZ);
        const date = dateString.replace(/.d*Z/g, '');
        const res = await axios.post(
          `http://${async_state.server}:${async_state.port}/api/v2/aggregate`,
          {
            unit_id: aggr,
            level:
              parent !== 1 ? state_aggregation.aggregationCollection.level : 1,
            taskid: state_aggregation.aggregationCollection.task,
            emission_date: JSON.parse(date),
            status: 30,
            datetime: JSON.parse(date),
            weight:
              parent === 1 &&
              state_aggregation.type_aggretion === 'serialization'
                ? state_aggregation.weight_parent
                : state_aggregation.weight,
            number_in_task:
              typeAggregate === 'ser1'
                ? state_aggregation.structure_list_aggregation[1].verified + 1
                : typeAggregate === 'ser0'
                ? state_aggregation.structure_list_aggregation[0].verified + 1
                : state_aggregation.structure_list_aggregation[
                    state_aggregation.aggregationCollection.level
                  ].verified + 1,
            serial:
              numberTail93 !== 'null' ? numberTail93.replace(/^93/, '') : '',
            dm_91:
              numberTail91 && numberTail91 !== 'null'
                ? `${numberTail91.replace(/^/, '').replace(/92.*/, '')}`
                : null,
            dm_92:
              numberTail92 && numberTail92 !== 'null'
                ? `${numberTail92.replace(/^/, '').replace(/93.*/, '')}`
                : null,
            dm_93:
              numberTail93 && numberTail93 !== 'null'
                ? `${numberTail93.replace(/^/, '').replace(/$/gm, '')}`
                : null,
          },
        );
        if (res) {
          console.log(
            'Запись агрегата в БД. api/v2/aggregate метод POST',
            res.config,
          );
        }
      } catch (e) {
        if (e?.response) {
          console.error('Response data:', e?.response?.data);
          console.error('Response status:', e.response.status);
          console.error('Response headers:', e.response.headers);
        }
      } finally {
        return true;
      }
    }
  };

  // patchAggregation = async parent => {
  //   if (async_state.aggr_tipografiya) {
  //     state_aggregation.aggregationCollection.aggr_dm = state_scan_code.scan_dm;
  //     console.log(
  //       `Отсканирован типографский агрегат ${state_aggregation.aggregationCollection.aggr_dm}`,
  //     );
  //   } else {
  //     console.log(
  //       `Получен агрегат из БД ${state_aggregation.aggregationCollection.aggr_dm}`,
  //     );
  //   }
  //   const aggr = state_aggregation.aggregationCollection.aggr_dm.replace(
  //     state.reg_x_tail,
  //     '',
  //   );
  //   const numberTail91 = String(
  //     state_aggregation.aggregationCollection.aggr_dm.match(/91.*/),
  //   );
  //   const numberTail92 = String(
  //     state_aggregation.aggregationCollection.aggr_dm.match(/92.*/),
  //   );
  //   const numberTail93 = String(
  //     state_aggregation.aggregationCollection.aggr_dm.match(/93.*/),
  //   );
  //   const numberTail3103 = String(
  //     state_aggregation.aggregationCollection.aggr_dm.match(/3103.*/),
  //   );
  //   const checkAggrIDinBD = await this.getAggregationID(aggr);
  //   const typeAggregate =
  //     parent === 1 && state_aggregation.type_aggretion === 'serialization'
  //       ? 'ser1'
  //       : parent !== 1 && state_aggregation.type_aggretion === 'serialization'
  //       ? 'ser0'
  //       : 'aggr';
  //   if (checkAggrIDinBD) {
  //     const dm_91 =
  //       checkAggrIDinBD.dm_91?.length === 6 &&
  //       checkAggrIDinBD.dm_91?.length !== '' &&
  //       checkAggrIDinBD.dm_91 !== null
  //         ? checkAggrIDinBD.dm_91
  //         : checkAggrIDinBD.dm_91?.length !== 6 &&
  //           checkAggrIDinBD.dm_91?.length !== '' &&
  //           checkAggrIDinBD.dm_91 !== null
  //         ? `91${checkAggrIDinBD.dm_91}`
  //         : null;
  //     const dm_92 =
  //       checkAggrIDinBD.dm_92?.length === 6 &&
  //       checkAggrIDinBD.dm_92?.length !== '' &&
  //       checkAggrIDinBD.dm_92 !== null
  //         ? checkAggrIDinBD.dm_92
  //         : checkAggrIDinBD.dm_91?.length !== 6 &&
  //           checkAggrIDinBD.dm_92?.length !== '' &&
  //           checkAggrIDinBD.dm_92 !== null
  //         ? `92${checkAggrIDinBD.dm_92}`
  //         : null;
  //     try {
  //       state_aggregation.aggregationCollection.aggr_dm =
  //         checkAggrIDinBD.unit_id;

  //       const typeAggregate =
  //         parent === 1 && state_aggregation.type_aggretion === 'serialization'
  //           ? 'ser1'
  //           : parent !== 1 &&
  //             state_aggregation.type_aggretion === 'serialization'
  //           ? 'ser0'
  //           : 'aggr';

  //       await this.upDateAggregationID(checkAggrIDinBD.unit_id, {
  //         status: 30,
  //         weight:
  //           parent === 1 && state_aggregation.type_aggretion === 'serialization'
  //             ? state_aggregation.weight_parent
  //             : state_aggregation.weight,
  //         number_in_task:
  //           typeAggregate === 'ser1'
  //             ? state_aggregation.structure_list_aggregation[1].verified + 1
  //             : typeAggregate === 'ser0'
  //             ? state_aggregation.structure_list_aggregation[0].verified + 1
  //             : state_aggregation.structure_list_aggregation[
  //                 state_aggregation.aggregationCollection.level
  //               ].verified + 1,
  //         dm_91: dm_91,
  //         dm_92: dm_92,
  //       });
  //     } catch (e) {
  //       console.error('Ошибка patch/изменение агрегата', e, e?.response?.data);
  //     }
  //   } else {
  //     try {
  //       const dateZ = new Date();
  //       const dateString = JSON.stringify(dateZ);
  //       const date = dateString.replace(/.d*Z/g, '');
  //       const res = await axios.post(
  //         `http://${async_state.server}:${async_state.port}/api/v2/aggregate`,
  //         {
  //           unit_id: aggr,
  //           level:
  //             parent !== 1 ? state_aggregation.aggregationCollection.level : 1,
  //           taskid: state_aggregation.aggregationCollection.task,
  //           emission_date: JSON.parse(date),
  //           status: 30,
  //           datetime: JSON.parse(date),
  //           weight:
  //             parent === 1 &&
  //             state_aggregation.type_aggretion === 'serialization'
  //               ? state_aggregation.weight_parent
  //               : state_aggregation.weight,
  //           number_in_task:
  //             typeAggregate === 'ser1'
  //               ? state_aggregation.structure_list_aggregation[1].verified + 1
  //               : typeAggregate === 'ser0'
  //               ? state_aggregation.structure_list_aggregation[0].verified + 1
  //               : state_aggregation.structure_list_aggregation[
  //                   state_aggregation.aggregationCollection.level
  //                 ].verified + 1,
  //           serial:
  //             numberTail93 !== 'null' ? numberTail93.replace(/^93/, '') : '',
  //           dm_91:
  //             numberTail91 && numberTail91 !== 'null'
  //               ? `${numberTail91.replace(/^/, '').replace(/92.*/, '')}`
  //               : null,
  //           dm_92:
  //             numberTail92 && numberTail92 !== 'null'
  //               ? `${numberTail92.replace(/^/, '').replace(/93.*/, '')}`
  //               : null,
  //           dm_93:
  //             numberTail93 && numberTail93 !== 'null'
  //               ? `${numberTail93.replace(/^/, '').replace(/$/gm, '')}`
  //               : null,
  //         },
  //       );
  //       if (res) {
  //         console.log(
  //           'Запись агрегата в БД. api/v2/aggregate метод POST',
  //           res.config,
  //         );
  //       }
  //     } catch (e) {
  //       if (e.response) {
  //         console.error('Response data:', e?.response?.data);
  //         console.error('Response status:', e.response.status);
  //         console.error('Response headers:', e.response.headers);
  //       }
  //     } finally {
  //       return true;
  //     }
  //   }
  // };

  buildAggregate = async (aggregat, parent) => {
    const reqFunc = async content_dm => {
      if (state_aggregation.data_kigu !== null) {
        console.log(
          'Агрегат взят из памяти. Ранее сгенерированный КИГУ',
          state_aggregation.data_kigu !== null
            ? state_aggregation.data_kigu.replace(state.reg_x_tail, '')
            : aggregat.replace(state.reg_x_tail, ''),
        );
      } else {
        console.log('Использован только что сгенерированный агрегат');
      }
      console.log(
        `Отправлен запрос на сборку агрегата по api build_aggregate с данными: уровень агргета - ${
          parent !== 1 ? state_aggregation.aggregationCollection.level : 1
        }, код агрегата - ${aggregat}, список вложенных кодов - ${content_dm}`,
      );
      const res = await req.post('build_aggregate/', {
        level: parent !== 1 ? state_aggregation.aggregationCollection.level : 1,
        parent:
          state_aggregation.data_kigu !== null
            ? state_aggregation.data_kigu.replace(state.reg_x_tail, '')
            : aggregat.replace(state.reg_x_tail, ''),
        content: content_dm,
      });
      if (content_dm?.length !== 0) {
        if (res) {
          state_aggregation.setParameters('data_kigu', null);
          // await this.upDateAggregationID(aggregat, { status: 30 });
          const clearParentBuffer =
            (parent === 1 &&
              state_aggregation.type_aggretion === 'serialization') ||
            (state_aggregation.isParallelBuildActive?.() &&
              Number(parent) ===
                Number(state_aggregation.aggregationBuildTargetLevel));
          if (clearParentBuffer) {
            state_aggregation.clearGroupAggregationParent();
          } else {
            state_aggregation.clearGroupAggregation();
          }

          state_debug.addRowDebugAction(
            `Агрегация ${aggregat}, уровень агрегата - ${
              !parent ? state_aggregation.aggregationCollection.level : 1
            }`,
            `Список - ${content_dm}`,
            tasksGreen,
          );
          return true;
        }
      } else {
        if (
          state_aggregation.type_aggretion === 'serialization' &&
          state_aggregation.type_aggretion === 'new'
        ) {
          state.visibleMessageServer(
            false,
            'Внимание! Сборка не удалась! Не найдены коды для сбора агрегата! Попробуйте повторить или перезапустите операцию',
          );
        }

        return true;
      }
    };

    const resolveBuildGroup = () => {
      const useGroupParent = shouldUseGroupParentForBuild({
        typeAggretion: state_aggregation.type_aggretion,
        typeSets: state_sets.type_sets,
        parent,
        buildTargetLevel: state_aggregation.aggregationBuildTargetLevel,
        workLevel: state_aggregation.aggregationCollection.level,
      });
      return useGroupParent
        ? state_aggregation.aggregationCollection.groupParent
        : state_aggregation.aggregationCollection.group;
    };

    try {
      const group = resolveBuildGroup();
      const content_dm = [];
      group.map(a => {
        content_dm.push(a.dm);
      });
      return await reqFunc(content_dm);
    } catch (e) {
      console.error('buildAggregate', e?.response?.data, e.status);
      if (e.status === 404) {
        const group = resolveBuildGroup();
        const content_dm = [];
        group.map(a => {
          content_dm.push(state_scan_code.checkSsccOr(a.dm));
        });
        return await reqFunc(content_dm);
      }
    }
  };

  // Получить юникодшаблона
  getCodeTemplate = async (id, printer, type) => {
    if (!type) return false;

    const showTemplateError = responseData => {
      state.visibleMessageServer(
        true,
        getPrinterServerErrorMessage(
          responseData,
          'Не удалось получить шаблон с принтера',
        ),
        'error',
      );
    };

    try {
      const res = await reqPrinter.post('printing/str_template', {
        template: {
          id_template: Number(id),
          is_update: state_printing.template_is_update,
        },
        setting_printer: {
          host: printer.ip !== undefined ? printer.ip : printer.host,
          port: printer.port,
          type_printer: type,
          number_labels: 1,
          printer_resolution:
            printer.dpi !== undefined
              ? printer.dpi
              : printer.printer_resolution,
          //printer.ip !== undefined ? printer.ip : printer.host
        },
      });
      if (res.data.success) {
        return res.data.data;
      }
      showTemplateError(res.data);
      return false;
    } catch (e) {
      console.log('getCodeTemplate', e?.response?.data || e?.message);
      showTemplateError(e?.response?.data);
      return false;
    }
  };

  crptStatus = async id => {
    try {
      const res = await req(`crpt_code_status?code=${encodeURIComponent(id)}`);
      if (res) {
        return res.data.data[`${id}`][0];
      }
    } catch (e) {
      // state.visibleMessageServer(false, 'Не удалось получить статус из ЦРПТ');
      return 'Не удалось получить статус из ЦРПТ';
    }
  };

  getUnusedPrinters = async () => {
    try {
      const printers = await req('printers/?unused=true&size=100&number=0');
      if (printers) {
        return printers.data.data?.response;
      }
    } catch (e) {
      console.error(e?.response?.data);
    }
  };

  pingRePrinter = async (host, port, _no_message) => {
    const no_message = _no_message ?? false;

    const showPrinterPingError = responseData => {
      state.visibleMessageServer(
        true,
        getPrinterServerErrorMessage(responseData, PRINTER_TIMEOUT_MSG),
        'error',
      );
    };

    try {
      const printer = JSON.parse(async_state.printer_reprinting);
      const lang_printer = state_printing.checkTypePrint(printer.type);
      if (lang_printer === null || lang_printer === undefined) {
        return false;
      }
      const res = await reqPrinter.post('trial_printing/ping', {
        host: host,
        port: port,
        type_printer: lang_printer,
      });

      if (!res.data.success) {
        showPrinterPingError(res.data);
        return false;
      }
      if (res.data.data === 'Готов к работе') {
        if (no_message !== true) {
          state.visibleMessageServer(
            true,
            `Ответ от принтера. ${res.data.data}`,
          );
        }
      } else if (no_message !== true) {
        state.visibleMessageServer(true, `Ответ от принтера. ${res.data.data}`);
      }
      return res.data.data;
    } catch (e) {
      console.log('pingRePrinter', e?.response?.data || e?.message);
      showPrinterPingError(e?.response?.data);
      return false;
    }
  };

  printingAttachments = async dm => {
    try {
      const resAggr = await this.getAggregationID(dm);
      if (resAggr) {
        if (resAggr.level !== 0)
          return state.visibleMessageServer(
            true,
            'Неверный уровень агрегата, отканируйте, пожалуйста, упаковку (0 уровень в ПО DMC)',
          );
        const res = await req(
          `code_hierarchy?code=${encodeURIComponent(
            resAggr.unit_id,
          )}&tails_from_order=true`,
        );
        if (res.status === 200) {
          return res.data.data.content;
        }
      }
    } catch (e) {
      console.error(e?.response?.data);
      if (e.status === 404) {
        return state.visibleMessageServer(
          true,
          'Код агрегата не найден в базе данных',
        );
      }
    }
  };

  getHandOverClientID = async () => {
    try {
      // return;
      const res = await req(`clients/${state.device_id}`);
      if (res) {
        console.log('client ID найден на сервере DMC');
        await this.patchHandOverClientID();
      }
    } catch (e) {
      if (axios.isCancel(e)) {
        return;
      }
      console.error(
        'getHandOverClientID data',
        e?.response?.data,
        e?.response?.status,
      );
      if (e?.response?.status === 404) {
        console.log(
          'client ID НЕ найден на сервере DMC, создаю новое устройство...',
        );
        await this.postHandOverClientID();
      }
    }
  };

  postHandOverClientID = async () => {
    try {
      const date = new Date();
      date.setHours(date.getHours() + 3);
      const getSHA256 = str => {
        return createHash('sha256').update(str).digest('hex');
      };
      const res = await req.post('clients', {
        name: 'DMC Mobile',
        type: 'TSD',
        version: state_version.version_app,
        last_session: date.toJSON().replace(/.{5}$/, ''),
        pc_data: state.device_id,
        pc_data_hash: getSHA256(`TSD:${state.device_id}:TSD`),
        id: state.device_id,
      });
      if (res.status === 200) {
        await this.checkLicensing();
      }
    } catch (e) {
      console.error(e?.response?.data);
    }
  };

  patchHandOverClientID = async () => {
    try {
      const date = new Date();
      const getSHA256 = str => {
        return createHash('sha256').update(str).digest('hex');
      };
      const res = await req.patch(
        `clients/${encodeURIComponent(state.device_id)}`,
        {
          name: 'DMC Mobile',
          type: 'TSD',
          version: state_version.version_app,
          last_session: date.toJSON().replace(/.{5}$/, ''),
          pc_data: state.device_id,
          pc_data_hash: getSHA256(`TSD:${state.device_id}:TSD`),
        },
      );
      if (res.status === 200) {
        await this.checkLicensing();
      }
    } catch (e) {
      console.error(e?.response?.data);
    }
  };

  checkLicensing = async () => {
    try {
      const res = await req(
        `client_licencing/licencing/${encodeURIComponent(state.device_id)}`,
      );
      if (res.status === 200) {
        if (res.data.data.licence_key) {
          console.log('Лицензия найдена');
          state.setParameters('subscriptionType', 1);
          return 1;
        } else {
          state.setParameters('subscriptionType', 0);
          console.log('Отсутствует лицензия!');
          // state.setParameters('subscriptionType', 1);
          return 0;
        }
      }
    } catch (e) {
      console.error(e?.response?.data);
      return -1;
    }
  };

  // Получить DM по заданию (для тестов)
  getDmInTask = async () => {
    return;
    try {
      const res = await req(
        `dm/?size=${auto_test_settings.settings.size_req}&taskid=${auto_test_settings.settings.task.taskid}`,
      );
      if (res) {
        if (res.status === 200) {
          return res.data.data.response;
        }
      }
    } catch (e) {
      console.error(e?.response?.data);
    }
  };

  getMarkingOptionsIntegrations = async () => {
    try {
      const res = await req('marking_options/integrations');
      if (res.data?.success && Array.isArray(res.data?.data)) {
        state_write_off.setParameters(
          'write_off_menu_visible',
          res.data.data.includes('UT'),
        );
      } else {
        state_write_off.setParameters('write_off_menu_visible', false);
      }
    } catch (e) {
      console.error(e?.response?.data);
      state_write_off.setParameters('write_off_menu_visible', false);
    }
  };

  // Ютрейс
  getWriteOffEvent = async () => {
    try {
      const res = await req('utrace');
      if (res.data.success) {
        state_write_off.setParameters('list_action', res.data.data.action);
        state_write_off.setParameters(
          'list_documents_all',
          res.data.data.documentType,
        );
        state_write_off.setParameters('list_docunets', null);
      }
    } catch (e) {
      console.error(e);
    }
  };

  writeOff = async () => {
    try {
      const res = await req.post(
        'utrace/withdrawal',
        state_write_off.write_off,
      );
      if (res.data.success) {
        state.visibleMessageServer(
          false,
          'Документ отправлен на обработку. Просмотреть статус документа можете в DMC manager',
          'ok',
        );
        console.log('Списание', res);
        state_write_off.resetDataWriteOff();
      } else {
        console.log('Списание не удалось на уровне API DMC', res);
      }
    } catch (e) {
      console.error(e?.response?.data);
    }
  };

  updateutrace = async code => {
    try {
      await req.post('utrace/transformation', {
        unit_id: code,
      });
    } catch (e) {
      console.error(e?.response?.data);
    }
  };

  //

  testBdPrintService = async () => {
    try {
      const res = await reqPrinter('setting/db_version', { timeout: 1000 });
      return res.data.success;
    } catch (e) {
      return false;
    }
  };

  // получение списка продукции из бд зарегестрированные в ЦРПТ
  listCrptProductions = async () => {
    try {
      const res = await reqWithoutV2('info');
      if (res.status === 200) {
        state.setParameters(
          'supported_product_groups',
          res.data.supported_product_groups,
        );
      }
    } catch (e) {
      console.error(e?.response?.data);
    }
  };
}
export default new apiRequest();
