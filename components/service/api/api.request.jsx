import axios from 'axios';
import state from '../state/state';
import state_aggregation from '../state/state_aggregation';
import { req, reqAggr, reqPrinter } from './api.config';
import async_state from '../state/async_state';
import { error, tasksGreen } from '../../../style/var_style';
import state_debug from '../state/state_debug';
import checkDm from '../../agregation/check.dm';
import { createHash } from 'react-native-quick-crypto';
import state_scan_code from '../state/state_scan_code';
import auto_test_settings from '../state/auto_test_settings';
import auto_test_state from '../state/auto_test_state';
import { Alert } from 'react-native';

class apiRequest {
  testServer = async () => {
    const res = await req('dmc_db_version', { timeout: 2000 });
    return res.data.success;
  };
  testServerPing = async () => {
    const res = await req('dmc_db_version', { timeout: 1000 });
    return res.data.success;
  };

  dmInfo = async dm => {
    const startTime = new Date();
    try {
      const res = await req(`dm/dm?dm_id=${encodeURIComponent(dm)}`);
      if (res) {
        await state_debug.addRowDebugTime(
          `get-запрос dm/dm?dm_id=${encodeURIComponent(dm)}`,
          startTime,
          300,
        );
        return res.data.data;
      }
    } catch (e) {
      console.error(e);
    }
  };

  getGtin = async gtin => {
    try {
      const res = await req(`products/${gtin}`);
      return res.data.data;
    } catch (e) {
      console.error(e);
    }
  };

  getPrintTemplatesList = async () => {
    try {
      const res = await req(`print_templates/?size=300`);
      console.log(res.data.data.response);
      return res.data.data.response;
    } catch (e) {
      console.error(e);
    }
  };

  getPrintTemplates = async id_template => {
    try {
      const res = await req(`print_templates/${id_template}`);
      return res.data.data.template;
    } catch (e) {
      console.error(e);
    }
  };

  getLine = async id_line => {
    const startTime = new Date();
    try {
      const res = await req(`lines/get_line/${id_line}`);
      if (res) {
        await state_debug.addRowDebugTime(
          `get-запрос lines/get_line/${id_line}`,
          startTime,
          300,
        );
        return res.data['data'];
      }
    } catch (e) {
      console.error(e);
    }
  };

  getAllTasks = async countPage => {
    const startTime = new Date();
    try {
      const allManualLine = await req(
        'lines/?size=100&number=0&is_manual=True',
      );
      if (allManualLine) {
        await state_debug.addRowDebugTime(
          `get-запрос lines/?size=100&number=0&is_manual=True=${countPage}&${'lines'}statuses=6&statuses=7`,
          startTime,
          300,
        );
      }
      const resManualLine = JSON.parse(allManualLine.request._response).data[
        'response'
      ];
      let lines = '';
      resManualLine.forEach(line => {
        lines += `lines=${line.lineid}&`;
      });
      const res = await req(
        `tasks/unified_query?size=5&number=${countPage}&${lines}statuses=6&statuses=7`,
      );
      if (res) {
        await state_debug.addRowDebugTime(
          `get-запрос tasks/unified_query?size=5&number=${countPage}&${'lines'}statuses=6&statuses=7`,
          startTime,
          300,
        );
        return res.data['data']['response'];
      }
    } catch (e) {
      console.error(e);
    }
  };

  getAllTasksSets = async countPage => {
    const startTime = new Date();
    try {
      const res = await req(
        `tasks/unified_query?size=5&number=${countPage}&statuses=60&statuses=60`,
      );
      if (res) {
        await state_debug.addRowDebugTime(
          `Получаем задания для наборов. tasks/unified_query?size=5&number=${countPage}&statuses=60&statuses=61`,
          startTime,
          300,
        );
        return res.data['data']['response'];
      }
    } catch (e) {
      console.error('getAllTasksSets error', e);
    }
  };

  getSetCount = async gtin => {
    try {
      const res = await req(`set_contents/${gtin}`);
      return res.data.data;
    } catch (e) {
      console.error(e);
    }
  };

  getAllTasksCreateAggregate = async url => {
    const startTime = new Date(); // Записываем время начала выполнения функции
    try {
      const res = await req(`tasks/unified_query${url}`);
      if (res) {
        await state_debug.addRowDebugTime(
          `get-запрос tasks/unified_query${url}`,
          startTime,
          300,
        );
      }
      if (res.status === 200) {
        return res.data['data']['response'];
      }
    } catch (e) {
      console.error('getAllTasksCreateAggregate', e);
    }
  };

  getTask = async task => {
    const startTime = new Date(); // Записываем время начала выполнения функции
    try {
      console.log('------ 1', task);
      const res = await req(`tasks/unified_query?tasks=${task}`);
      console.log('------ 2', res);
      if (res) {
        await state_debug.addRowDebugTime(
          `get-запрос tasks/unified_query?tasks=${task}`,
          startTime,
          300,
        );
      }
      if (res.status === 200) {
        return res.data.data.response[0];
      } else {
        console.error('Не удалось получить задание');
      }
    } catch (e) {
      console.error('getTask', e);
    }
  };

  checkCountDM = async task => {
    const res = await req(`task_count_data/${task}`);
    if (res) {
      return res.data.data;
    }
  };

  checkCountAggr = async (task, lvl) => {
    console.log('checkCountAggr', lvl);
    const res = await req(`task_aggr_count_data/${task}`);
    if (res) {
      return res.data.data.response[
        lvl ? lvl : state_aggregation.aggregationCollection.level
      ];
    }
  };

  updateCountAggrPrinting = async lvl => {
    const count = await this.checkCountAggr(
      state_aggregation.aggregationCollection.task,
    );
    if (count) {
      this.patchAggrCount({ printed: count.printed + 1 }, lvl);
    }
  };

  patchDM = async (_dm_id, obj, event, task) => {
    let dm_id = _dm_id;
    if (
      (dm_id.length === 20 && obj.aggregate) ||
      (dm_id.length === 18 && obj.aggregate)
    ) {
      const checkSSCCDM = this.getAggregationID(dm_id);
      if (checkSSCCDM.status === 200) {
        dm_id = checkSSCCDM.unit_id;
      } else {
        console.error('patchDM, проверка checkSSCCDM', checkSSCCDM);
      }
    }
    const startTime = new Date();
    try {
      const resDm = await this.dmInfo(dm_id);
      console.log('decrementWeigth 0', resDm);
      const res = await req.patch(
        `dm/dm?dm_id=${encodeURIComponent(dm_id)}`,
        obj,
      );
      if (res) {
        state.setParamrtersRetry('modal', false);
        await state_debug.addRowDebugTime(
          `patch-запрос dm/dm?dm_id=${encodeURIComponent(dm_id)}`,
          startTime,
          300,
        );
      }
      if (res.status === 200 && event === 'verified') {
        const resCount = await this.updateCountTask(task, {
          verified: state.count_verification + 1,
        });
        if (resCount && auto_test_state.auto_test) {
          auto_test_state.checkCountAfter(
            state.count_verification + 1,
            resCount.verified,
            'Ошибка счётчиков в сериализации',
          );
        }
        state.countIncrementVerification();
        await state.writeScanMessage(`КМ "${dm_id}" - успешно верифицирован`);
      }
      if (res.status === 200 && event === 'defects') {
        const resCount = await this.checkCountDM(task);
        if (resCount) {
          await this.updateCountTask(task, {
            defects: resCount.defects + 1,
          });
        }
      }
      if (res.status === 200 && event === 'defects_v') {
        console.log(`Отбракован ${dm_id}. Задания ${task}`);
        const resCount = await this.checkCountDM(task);
        if (resCount) {
          await this.updateCountTask(task, {
            verified: resCount.verified - 1,
            defects: resCount.defects + 1,
          });
          await this.decrementWeigth(resDm);
        }
      }
      if (res.status === 200 && event === 'drop') {
        console.log(
          `Код ${dm_id} изъят из агрегата. Из агрегата ${state_aggregation.aggregationCollection.aggr_gtin}`,
        );
      }
      await state_debug.addRowDebugAction(
        `Изменение кода ${encodeURIComponent(dm_id)}.`,
        `Данные переданые на сервер ${JSON.stringify(
          res.config.data,
        )}. Данные ответа с сервер ${JSON.stringify(res.data)}`,
        tasksGreen,
      );
      return res.status;
    } catch (e) {
      console.error('patchDM', e);
      if (event === 'verified') {
        state.setParamrtersRetry('messages', [
          'Ошибка при попытки сериализовать КМ',
          'проверьте наличие интернет соединения и доступность до сервера',
        ]);
        state.setParamrtersRetry('modal', true);
      }

      state.setScanAllowed(true);
    }
  };

  patchAggrCount = async (obj, parent) => {
    const startTime = new Date();
    try {
      const res = await req.patch(
        `/task_aggr_count_data/?taskid=${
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

      if (res) {
        await state_debug.addRowDebugTime(
          `patch-запрос /task_aggr_count_data/?taskid=${
            state_aggregation.aggregationCollection.task
          }&level=${
            !parent ? state_aggregation.aggregationCollection.level : 1
          }`,
          startTime,
          300,
        );
      }
      if (res.status === 200) {
        if (obj.verified) {
          if (auto_test_state.auto_test) {
            auto_test_state.checkCountAfter(
              obj.verified + 1,
              res.data.data.verified,
              'Ошибка счётчиков в агрегации',
            );
          }
        }
        return res;
      }
    } catch (e) {
      console.error(e);
    }
  };

  postDM = async obj => {
    const startTime = new Date();
    try {
      const res = await req.post('dm', obj);
      if (res) {
        await state_debug.addRowDebugTime(`post-запрос dm`, startTime, 300);
      }
    } catch (e) {
      console.error(e);
    }
  };

  patchListDM = async (obj, event) => {
    // const startTime = new Date();
    try {
      // const res = await req.patch('dm/list_dm', obj);
      // if (res) {
      //   await state_debug.addRowDebugTime(
      //     `patch-запрос dm/list_dm`,
      //     startTime,
      //     300,
      //   );
      //   console.log('patchListDM', res);
      // }

      let indexInterval = 0;
      const intervalID = setInterval(async () => {
        console.log('!Обновляем список КМ', obj, obj.list_code[indexInterval]);

        await this.patchDM(
          obj.list_code[indexInterval],
          { aggregate: null },
          event,
          state_aggregation.aggregationCollection.task,
        );
        indexInterval++;
        if (indexInterval >= obj.list_code.length) {
          clearInterval(intervalID);
        }
      }, 300);
      // obj.list_code.map(dm => {
      //   this.patchDM(
      //     dm,
      //     { aggregate: null },
      //     'defects_v',
      //     state_aggregation.aggregationCollection.task,
      //   );
      // });
    } catch (e) {
      console.error(e);
    }
  };

  updateCountTask = async (taskid, obj) => {
    const startTime = new Date();
    try {
      const res = await req.patch(`task_count_data/${taskid}`, obj);
      if (res) {
        console.log('=== obj.status === 50 === 8 decrementWeigth 10', res, obj);
        await state_debug.addRowDebugTime(
          `patch-запрос task_count_data/${taskid}`,
          startTime,
          300,
        );
      }
      if (res.status === 200) {
        return res.data.data;
      }
    } catch (e) {
      console.error('patchDM', e, taskid, obj);
    }
  };

  updateTask = async (taskid, obj) => {
    const startTime = new Date();
    try {
      const res = await req.patch(`tasks/${taskid}`, obj);
      if (res) {
        await state_debug.addRowDebugTime(
          `patch-запрос tasks/${taskid}`,
          startTime,
          300,
        );
      }
    } catch (e) {
      console.error(e);
    }
  };

  getFactoryID = async () => {
    const startTime = new Date();
    try {
      const res = await req('factory_numbers');
      if (res) {
        await state_debug.addRowDebugTime(
          `get-запрос factory_numbers`,
          startTime,
          300,
        );
        return res.data.data.response;
      }
    } catch (e) {
      console.error(e);
    }
  };

  getAggregateList = async agrid => {
    const startTime = new Date();
    try {
      let res = await req(
        `dm?size=${state.size_response}&aggregate=${encodeURIComponent(agrid)}`,
      );
      // console.log('getAggregateList ==>', res);
      if (
        state_aggregation.type_aggretion !== 'serialization' &&
        state_aggregation.type_aggretion !== 'new'
      ) {
        // console.log('getAggregateList 0');

        if (res) {
          // console.log('getAggregateList 0.1');

          await state_debug.addRowDebugTime(
            `get-запрос dm?size=${
              state.size_response
            }&aggregate=${encodeURIComponent(agrid)}`,
            startTime,
            300,
          );
          // console.log('getAggregateList 0.2');
          if (res.data['data']['response'].length !== 0) {
            // console.log('getAggregateList 2', res.data['data']['response']);

            return res.data['data']['response'];
          } else {
            // console.log('getAggregateList 0.3');
            const resAggr = await this.mutationSSCCCode(
              agrid,
              `dm?size=${state.size_response}&aggregate`,
              'get',
            );
            if (resAggr) {
              // console.log('getAggregateList 3', resAggr);

              return resAggr.response;
            } else {
              // console.log('getAggregateList 0.4');

              return [];
            }
          }
        }
      } else {
        return res.data.data.response;
      }
    } catch (e) {
      console.error('getTask', e);
    }
  };

  getAllAggregates = async agrid => {
    const startTime = new Date();
    try {
      const res = await req(
        `aggregate/?size=${
          state.size_response
        }&number=0&parent_id=${encodeURIComponent(agrid)}`,
      );
      if (res) {
        await state_debug.addRowDebugTime(
          `get-запрос aggregate/?size=${
            state.size_response
          }&number=0&parent_id=${encodeURIComponent(agrid)}`,
          startTime,
          300,
        );
      }
      console.log('!getAllAggregates', res);
      if (res.data.data.response.length !== 0) {
        return res.data.data?.response;
      } else {
        const mutation = await this.mutationSSCCCode(
          agrid,
          `aggregate/?size=${state.size_response}&number=0&parent_id`,
          'get',
        );
        return mutation?.response;
      }
    } catch (e) {
      console.error(e);
    }
  };

  mutationSSCCCode = async (id, url, method) => {
    if (/^\d{18}$/.test(id)) {
      const startTime = new Date();
      const resAggr = await req[method](`${url}=00${encodeURIComponent(id)}`);
      if (resAggr) {
        await state_debug.addRowDebugTime(
          `${method}-запрос ${url}=00${
            state.size_response
          }&number=0&parent_id=${encodeURIComponent(id)}`,
          startTime,
          300,
        );
        state_aggregation.setParameters('aggr_00', resAggr.data.data.unit_id);
        return resAggr.data.data;
      }
    } else if (/^\d{20}$/.test(id)) {
      console.log('mutationSSCCCode 20 1');
      const startTime = new Date();
      const resAggr = await req(
        `${url}=${encodeURIComponent(id.replace(/^00/, ''))}`,
      );

      if (resAggr) {
        await state_debug.addRowDebugTime(
          `${method}-запрос ${url}=${
            state.size_response
          }&number=0&parent_id=${encodeURIComponent(id)}`,
          startTime,
          300,
        );
        state_aggregation.setParameters('aggr_00', resAggr.data.data.unit_id);

        return resAggr.data.data;
      }
    } else return undefined;
  };

  getAggregationID = async id => {
    // if (
    //   // state_aggregation.type_aggretion === 'new' ||
    //   state_aggregation.type_aggretion === 'serialization'
    // )
    //   return;
    const startTime = new Date();
    try {
      const resAggr = await req(
        `aggregate/unit_id?unit_id=${encodeURIComponent(id)}`,
      );

      if (resAggr.status === 200) {
        await state_debug.addRowDebugTime(
          `get-запрос aggregate/unit_id?unit_id=${encodeURIComponent(id)}`,
          startTime,
          300,
        );
        console.log('resAggr', resAggr);
        return resAggr.data.data;
      } else {
        await state_debug.addRowDebugTime(
          `get-запрос aggregate/unit_id?unit_id=${encodeURIComponent(id)}`,
          startTime,
          300,
        );
        return undefined;
      }
    } catch (e) {
      if (
        state_aggregation.type_aggretion !== 'new' &&
        state_aggregation.type_aggretion !== 'serialization'
      ) {
        console.error(
          'getAggregationID ошибка получения информации по агрегату',
          e,
        );
        if (e?.status === 404) {
          return await this.mutationSSCCCode(
            id,
            'aggregate/unit_id?unit_id',
            'get',
          );
        }
      }

      console.error('getAggregationID error 3', e);
    }
    // finally {
    // if (state_aggregation.type_aggretion === 'patch') {
    // // return true;
    // }

    // this.cache.delete(id);
    // }
  };

  decrementWeigth = async resID => {
    try {
      state_aggregation.aggregationCollection.task = resID.taskid;
      const resCount = await this.checkCountAggr(resID.taskid);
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

      if (resCount) {
        await this.patchAggrCount({
          // verified: resCount.verified - (!count ? 1 : count),
          // defects: resCount.defects + (!count ? 1 : count),
          verified_in_measure_units:
            resCount.verified_in_measure_units - resID.weight,
        });
        return resCount;
      }
    } catch (e) {
      console.error('decrementWeigth', e);
    }
  };

  upDateAggregationID = async (id, _obj, count) => {
    const startTime = new Date();
    try {
      let obj = _obj;
      const resID = await this.getAggregationID(id);
      if (/\d{20}/.test(obj.parent_id) || /\d{18}/.test(obj.parent_id)) {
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
        console.log('resID 1', resID, obj, res, res.status);
        if (res.status === 200) {
          await state_debug.addRowDebugTime(
            `patch-запрос aggregate/unit_id?unit_id=${encodeURIComponent(
              resID.unit_id,
            )}`,
            startTime,
            300,
          );
          if (obj.status === 50) {
            const resCount = await this.decrementWeigth(resID);

            if (resCount) {
              await this.patchAggrCount({
                verified: resCount.verified - (!count ? 1 : count),
                defects: resCount.defects + (!count ? 1 : count),
              });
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
      }
    } catch (e) {
      console.error('upDateAggregationID', e);
      state_debug.addRowDebugAction(
        `Отбраковка`,
        `Ошибка приложения - ${e}`,
        JSON.stringify(error),
      );
    } finally {
      return true;
    }
  };

  upDateAggregationList = async obj => {
    try {
      console.log('! Обновляем список агрегатов', obj);
      // const res = await req.patch('aggregate/list_unit_id', obj);
      // console.log('! отбраковка res', res);
      // if (res.status === 200) {
      //   return true;
      // } else {
      //   return false;
      // }
      let indexInterval = 0;
      const intervalID = setInterval(async () => {
        console.log(
          '!obj.list_code[indexInterval]',
          obj.list_code[indexInterval],
        );
        await this.upDateAggregationID(
          obj.list_code[indexInterval],
          { parent_id: null },
          0,
        );

        if (indexInterval >= obj.list_code.length) {
          clearInterval(intervalID);
        }
        indexInterval++;
      }, 300);
    } catch (e) {
      console.error(e);
    }
  };

  getAggregateLevel = async agrid => {
    if (!state_aggregation.request_is_resolved) {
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
          console.log(
            'freeDM 1',
            state_aggregation.type_aggretion === 'new',
            freeDM.aggregate !== null,
            freeDM.aggregate !== '',
            !checkDm.checkPreaggr(freeDM),
            state_aggregation.type_aggretion === 'new' &&
              freeDM.aggregate !== null &&
              freeDM.aggregate !== '' &&
              !checkDm.checkPreaggr(freeDM),
          );
          if (
            state_aggregation.type_aggretion === 'new' &&
            freeDM.aggregate !== null &&
            freeDM.aggregate !== '' &&
            !checkDm.checkPreaggr(freeDM)
          ) {
            console.log('freeDM 2');
            state.visibleMessageServer(
              true,
              `КМ ${freeDM.dm} уже находится в агрегате.`,
            );
            return null;
          }

          return freeDM;
        }
      } else {
        if (
          state_aggregation.type_aggretion === 'new' &&
          res.parent_id !== null
        ) {
          state.visibleMessageServer(
            true,
            `КМ ${res.unit_id} уже находится в агрегате.`,
          );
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
    const startTime = new Date();
    try {
      const res = await reqAggr.post(
        `codegen/dmc?aggregation_level=${lvl}&product_gtin=${state_aggregation.aggregationCollection.gtin}&line_id=${state_aggregation.aggregationCollection.line}`,
      );
      if (res) {
        await state_debug.addRowDebugTime(
          `post-запрос codegen/dmc?aggregation_level=${lvl}&product_gtin=${state_aggregation.aggregationCollection.gtin}&line_id=${state_aggregation.aggregationCollection.line}`,
          startTime,
          300,
        );
        // await this.updateCountAggrPrinting(lvl);
        return res.data['data'].code;
      }
    } catch (e) {
      console.error(e);
    }
  };

  codegenAggrSscc = async lvl => {
    const startTime = new Date();
    try {
      const res = await reqAggr.post(`codegen/sscc?aggregation_level=${lvl}`);
      if (res) {
        // await this.updateCountAggrPrinting(lvl);
        await state_debug.addRowDebugTime(
          `post-запрос codegen/sscc?aggregation_level=${lvl}`,
          startTime,
          300,
        );
        return state_scan_code.checkSSCC(res.data['data'].code);
      }
    } catch (e) {
      console.error(e);
    }
  };

  codegenAggrKigu = async lvl => {
    const startTime = new Date();
    console.log('codegenAggrKigu');
    if (state_aggregation.data_kigu !== null) {
      return state_aggregation.data_kigu;
    }
    try {
      const res = await reqAggr.post(
        `codegen/kigu?task_id=${state_aggregation.aggregationCollection.task}`,
      );
      if (res) {
        // await this.updateCountAggrPrinting(lvl);
        await state_debug.addRowDebugTime(
          `post-запрос codegen/kigu?task_id=${state_aggregation.aggregationCollection.task}`,
          startTime,
          300,
        );
        state_aggregation.setParameters('data_kigu', res.data.data.code);
        return res.data['data'].code;
      }
    } catch (e) {
      if (e.toJSON().status === 404) {
        // state_debug.addRowDebugAction(
        //   `rePrinting`,
        //   'Нет подходящих КИГУ в БД',
        //   error,
        // );
        state.visibleMessageServer(
          true,
          'Нет подходящих КИГУ в БД для этого задания',
        );
        return { status: 404 };
      }
    }
  };

  getInitialCode = async () => {
    try {
      const res = await req(
        `aggregate/initial_code?taskid=${state_aggregation.aggregationCollection.task}&level=${state_aggregation.aggregationCollection.level}`,
      );
      if (res) {
        await state_debug.addRowDebugTime(
          `get-запрос aggregate/initial_code?taskid=${state_aggregation.aggregationCollection.task}&level=${state_aggregation.aggregationCollection.level}`,
          startTime,
          300,
        );
        return res.data.data.response.length + 1;
      }
    } catch (e) {
      console.error('getInitialCode', e);
    }
  };

  codegenAggrBelarus = async lvl => {
    const startTime = new Date();
    const number = await this.getInitialCode();
    try {
      if (number) {
        const res = await reqAggr.post(
          `codegen/belarus?gtin=${state_aggregation.aggregationCollection.gtin}&mandate=${state_aggregation.aggregationCollection.mandate}&level=${lvl}&number=${number}&size=${state_aggregation.aggregationCollection.size}&shift_number=${state_aggregation.aggregationCollection.shift_number}`,
        );
        if (res) {
          // await this.updateCountAggrPrinting(lvl);
          await state_debug.addRowDebugTime(
            `post-запрос codegen/belarus?gtin=${state_aggregation.aggregationCollection.gtin}&mandate=${state_aggregation.aggregationCollection.mandate}&level=${lvl}&number=${number}&size=${state_aggregation.aggregationCollection.size}&shift_number=${state_aggregation.aggregationCollection.shift_number}`,
            startTime,
            300,
          );
          return res.data['data'].code;
        }
      }
    } catch (e) {
      console.error(e);
    }
  };

  tsdPrinting = async print => {
    const startTime = new Date();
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
      // const res = await axios.post(
      //   `http://${async_state.server}:${async_state.port_print_station}/api/v1/printing`,
      //   print,
      //   {
      //     timeout: 1500,
      //   },
      // );
      console.log('! post printing');
      const res = await reqPrinter.post('printing', print);
      if (res) {
        await state_debug.addRowDebugTime(
          `post-запрос http://${async_state.server}:${async_state.port_print_station}/api/v1/printing`,
          startTime,
          300,
        );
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
    console.log('!level', state_aggregation.aggregationCollection.level);
    if (async_state.aggr_tipografiya) {
      state_aggregation.aggregationCollection.aggr_dm = state_scan_code.scan_dm;
      console.log(
        `Отсканирован типографский агрегат ${state_aggregation.aggregationCollection.aggr_dm}`,
      );
    } else {
      console.log(
        `Получен агрегат из БД ${state_aggregation.aggregationCollection.aggr_dm}`,
      );
    }
    const aggr = state_aggregation.aggregationCollection.aggr_dm.replace(
      /(93.*)|(91.*)|(92.*)/g,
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
    // if (auto_test_state.auto_test) {
    //   auto_test_state.autoTestTasksArrayUpdater(
    //     'dataAggrDM',
    //     { dm: aggr },
    //     auto_test_state.indx + 1,
    //   );
    // }
    const checkAggrIDinBD = await this.getAggregationID(aggr);
    console.log('!checkAggrIDinBD', checkAggrIDinBD);
    const startTime = new Date();
    if (checkAggrIDinBD) {
      try {
        await this.upDateAggregationID(checkAggrIDinBD.unit_id, {
          status: 30,
          number_in_task:
            parent === 1 && state_aggregation.type_aggretion === 'serialization'
              ? state_aggregation.structure_list_aggregation[1].verified
              : parent !== 1 &&
                state_aggregation.type_aggretion === 'serialization'
              ? state_aggregation.structure_list_aggregation[0].verified
              : state_aggregation.structure_list_aggregation[
                  state_aggregation.aggregationCollection.level
                ].verified,
        });
      } catch (e) {
        console.error('postAggregation 4', e, e.response.data);
      }
    } else {
      try {
        const dateZ = new Date();
        const dateString = JSON.stringify(dateZ);
        const date = dateString.replace(/.d*Z/g, '');
        console.log(
          '!level',
          parent,
          state_aggregation.aggregationCollection.level,
          parent !== 1 ? state_aggregation.aggregationCollection.level : 1,
        );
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
            number_in_task:
              parent === 1 &&
              state_aggregation.type_aggretion === 'serialization'
                ? state_aggregation.structure_list_aggregation[1].verified
                : parent !== 1 &&
                  state_aggregation.type_aggretion === 'serialization'
                ? state_aggregation.structure_list_aggregation[0].verified
                : state_aggregation.structure_list_aggregation[
                    state_aggregation.aggregationCollection.level
                  ].verified,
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

          await state_debug.addRowDebugTime(
            `post-запрос http://${async_state.server}:${async_state.port}/api/v2/aggregate`,
            startTime,
            300,
          );
        }
      } catch (e) {
        console.log(
          'Запись агрегата в БД. api/v2/aggregate метод POST',
          res.config,
        );
        if (e.response) {
          console.error('Response data:', e.response.data);
          console.error('Response status:', e.response.status);
          console.error('Response headers:', e.response.headers);
        }
      } finally {
        return true;
      }
    }
  };

  buildAggregate = async (aggregat, parent) => {
    const reqFunc = async content_dm => {
      console.log(
        'проверка',
        state_aggregation.data_kigu,
        aggregat,
        state_aggregation.data_kigu !== null
          ? state_aggregation.data_kigu
          : aggregat,
      );
      if (state_aggregation.data_kigu !== null) {
        console.log(
          'Агрегат взят из памяти. Ранее сгенерированный КИГУ',
          state_aggregation.data_kigu !== null
            ? state_aggregation.data_kigu.replace(/.*/, '')
            : aggregat.replace(/.*/, ''),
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
            ? state_aggregation.data_kigu.replace(/.*/, '')
            : aggregat.replace(/.*/, ''),
        content: content_dm,
      });
      if (content_dm.length !== 0) {
        if (res) {
          state_aggregation.setParameters('data_kigu', null);
          await state_debug.addRowDebugTime(
            `post-запрос build_aggregate/`,
            startTime,
            300,
          );
          await this.upDateAggregationID(aggregat, { status: 30 });
          console.log('!clearGroupAggregationParent parent', parent);
          if (parent === 1) {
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
        // if (parent === 1) {
        //   state_aggregation.clearGroupAggregationParent();
        // } else {
        //   state_aggregation.clearGroupAggregation();
        // }
        state.visibleMessageServer(
          false,
          'Внимание! Сборка не удалась! Не найдены коды для сбора агрегата! Попробуйте повторить или перезапустите операцию',
        );
        return true;
      }
    };

    const startTime = new Date();
    try {
      const group =
        parent === 1 && state_aggregation.type_aggretion === 'serialization'
          ? state_aggregation.aggregationCollection.groupParent
          : state_aggregation.aggregationCollection.group;
      const content_dm = [];
      group.map(a => {
        content_dm.push(a.dm);
      });
      return await reqFunc(content_dm);
    } catch (e) {
      console.error('buildAggregate', JSON.stringify(e), e.status);
      if (e.status === 404) {
        const group =
          parent === 1 && state_aggregation.type_aggretion === 'serialization'
            ? state_aggregation.aggregationCollection.groupParent
            : state_aggregation.aggregationCollection.group;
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
    const startTime = new Date();
    try {
      // state.serverPing(true);
      // const res = await axios.post(
      //   `http://${async_state.server}:${async_state.port_print_station}/api/v1/printing/str_template`,
      //   {
      //     template: {
      //       id_template: id,
      //       is_update: true,
      //     },
      //     setting_printer: {
      //       host: printer.ip !== undefined ? printer.ip : printer.host,
      //       port: printer.port,
      //       type_printer: type,
      //       number_labels: 1,
      //       printer_resolution: printer.dpi,
      //     },
      //   },
      // );
      const res = await reqPrinter.post('printing/str_template', {
        template: {
          id_template: id,
          is_update: true,
        },
        setting_printer: {
          host: printer.ip !== undefined ? printer.ip : printer.host,
          port: printer.port,
          type_printer: type,
          number_labels: 1,
          printer_resolution: printer.dpi,
        },
      });
      if (res) {
        await state_debug.addRowDebugTime(
          `post-запрос http://${async_state.server}:${async_state.port_print_station}/api/v1/printing/str_template`,
          startTime,
          300,
        );
      }
      console.log('getCodeTemplate', res);
      if (res.data.success) {
        return res.data.data;
      } else {
        return 'false';
      }
    } catch (e) {
      console.error('getCodeTemplate errr', JSON.stringify(e));
      // state.serverPing(false);
      if (axios.isAxiosError(e)) {
        const err = e.toJSON();
        console.error(JSON.stringify(err));
        console.error('message', err.message);
        state.visibleMessageServer(
          false,
          `Ошибка от от сервера: ${err.message}. Настройки принтера: ${err.config.data}`,
        );
        if (err.message === 'Network Error') {
          state.visibleMessageServer(
            false,
            'Печать невозможна! Не установлен редактор этикеток DMC!',
          );
        }
      }
    }
  };

  crptStatus = async id => {
    // const startTime = new Date();
    try {
      const res = await req(`crpt_code_status/?code=${encodeURIComponent(id)}`);
      if (res) {
        // await state_debug.addRowDebugTime(
        //   `get-запрос crpt_code_status/?code=${encodeURIComponent(id)}`,
        //   startTime,
        //   300,
        // );
        return res.data.data[`${id}`][0];
      }
    } catch (e) {
      console.error(e);
      return 'Не удалось получить статус';
    }
  };

  getUnusedPrinters = async () => {
    const startTime = new Date();
    try {
      const printers = await req('printers/?unused=true&size=100&number=0');
      if (printers) {
        await state_debug.addRowDebugTime(
          `get-запрос printers/?unused=true&size=100&number=0`,
          startTime,
          300,
        );
        return printers.data.data?.response;
      }
    } catch (e) {
      console.error(error);
    }
  };

  pingRePrinter = async () => {
    const startTime = new Date();
    try {
      const printer = JSON.parse(async_state.printer_reprinting);
      // state.serverPing(true);
      let lang_printer = '';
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
      // const res = await axios.post(
      //   `http://${async_state.server}:${async_state.port_print_station}/api/v1/trial_printing/ping`,
      //   {
      //     host: printer.host,
      //     port: printer.port,
      //     type_printer: lang_printer,
      //   },
      // );
      const res = await reqPrinter.post('trial_printing/ping', {
        host: printer.host,
        port: printer.port,
        type_printer: lang_printer,
      });
      if (res) {
        await state_debug.addRowDebugTime(
          `post-запрос http://${async_state.server}:${async_state.port_print_station}/api/v1/trial_printing/ping`,
          startTime,
          300,
        );
        if (res.data.success) {
          if (res.data.data !== 'Готов к работе') {
            state.visibleMessageServer(
              true,
              `Ошибка принтера. ${res.data.data}`,
            );
          } else {
            state.visibleMessageServer(
              true,
              `Ответ от принтера. ${res.data.data}`,
            );
          }
        }
        return res.data.data;
      }
    } catch (e) {
      console.error('pingRePrinter', e);
      return state.visibleMessageServer(
        true,
        'Ответ от принтера не получен. Возможные ошибки: 1. Принтер выключен. 2. На принтере отсутствует подключение к локальной сети',
      );
    } finally {
      // state.serverPing(false);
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
        console.log('resAggr', resAggr);
        const res = await req(
          `code_hierarchy?code=${encodeURIComponent(
            resAggr.unit_id,
          )}&tails_from_order=true`,
        );
        console.log(res);
        if (res.status === 200) {
          return res.data.data.content;
        }
      }
    } catch (e) {
      console.error(e.status);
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
      return;
      const res = await req(`clients/${state.device_id}`);
      console.log('getHandOverClientID', res);
      if (res) {
        console.log('есть данные');
        this.patchHandOverClientID();
      }
    } catch (e) {
      if (e.status === 404) {
        console.log('нет данных', e.status);
        this.postHandOverClientID();
      }

      console.error('getHandOverClientID err', e);
    }
  };

  postHandOverClientID = async () => {
    try {
      const date = new Date();
      date.setHours(date.getHours() + 3);
      const getSHA256 = str => {
        return createHash('sha256').update(str).digest('hex');
      };
      // console.log({
      //   name: 'DMC Mobile',
      //   type: 'TSD',
      //   version: 'DMC Mobile 1.0.4.5.021',
      //   last_session: date.toJSON().replace(/.{5}$/, ''),
      //   pc_data: state.device_id,
      //   pc_data_hash: getSHA256(`TSD:${state.device_id}:TSD`),
      //   id: state.device_id,
      // });
      const res = await req.post('clients', {
        name: 'DMC Mobile',
        type: 'TSD',
        version: 'DMC Mobile 1.0.4.5.20.7.12',
        last_session: date.toJSON().replace(/.{5}$/, ''),
        pc_data: state.device_id,
        pc_data_hash: getSHA256(`TSD:${state.device_id}:TSD`),
        id: state.device_id,
      });
      if (res.status === 200) {
        this.checkLicensing();
        // await state_debug.addRowDebugTime(
        //   `post-запрос clients`,
        //   startTime,
        //   300,
        // );
      }
    } catch (e) {
      console.error(e);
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
          version: 'DMC Mobile 1.0.4.5.20.7.12',
          last_session: date.toJSON().replace(/.{5}$/, ''),
          pc_data: state.device_id,
          pc_data_hash: getSHA256(`TSD:${state.device_id}:TSD`),
        },
      );
      if (res.status === 200) {
        this.checkLicensing();
        // await state_debug.addRowDebugTime(
        //   `patch-запрос clients/${state.device_id}`,
        //   startTime,
        //   300,
        // );
      }
    } catch (e) {
      console.error(e);
    }
  };

  checkLicensing = async () => {
    try {
      const res = await req(
        `client_licencing/licencing/${encodeURIComponent(state.device_id)}`,
      );
      console.log('checkLicensing 1', res);
      if (res.status === 200) {
        // await state_debug.addRowDebugTime(
        //   `get-запрос client_licencing/licencing/${state.device_id}`,
        //   startTime,
        //   300,
        // );
        console.log('checkLicensing 2', res);
        if (res.data.data.licence_key) {
          console.log('Лицензия найдена');
        } else {
          // state.setParameters('licensing', false);
          console.log('Отсутствцет лицензия!');
        }
      }
    } catch (e) {
      console.error(e);
    }
  };

  // Получить DM по заданию (для тестов)
  getDmInTask = async () => {
    try {
      const res = await req(
        `dm/?size=${auto_test_settings.settings.size_req}&taskid=${auto_test_settings.settings.task.taskid}`,
      );
      if (res) {
        await state_debug.addRowDebugTime(
          `get-запрос dm/?size=${auto_test_settings.settings.size_req}&taskid=${auto_test_settings.settings.task.taskid}`,
          startTime,
          300,
        );
        if (res.status === 200) {
          return res.data.data.response;
        }
      }
    } catch (e) {
      console.error(e);
    }
  };
}
export default new apiRequest();
