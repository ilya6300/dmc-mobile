import axios from 'axios';
import state from '../state/state';
import state_aggregation from '../state/state_aggregation';
import {req, reqAggr} from './api.config';
import audio_state from '../state/audio_state';
import async_state from '../state/async_state';
import {error} from '../../../style/var_style';

class apiRequest {
  testServer = async () => {
    const res = await req('dmc_db_version', {timeout: 2000});
    return res.data.success;
  };

  dmInfo = async dm => {
    try {
      const res = await req(`dm/dm?dm_id=${encodeURIComponent(dm)}`);
      console.log('>>>>>>>>>>> dmInfo <<<<<<<<<<<', res.data['data'], dm);
      return res.data['data'];
    } catch (e) {
      if (e.code === 'ERR_NETWORK') {
        state.visibleMessageServer(
          true,
          'Ошибка! Подключение к серверу отсутвует!',
        );
      }
      console.error(e);
    }
  };
  getGtin = async gtin => {
    try {
      const res = await req(`products/${gtin}`);
      return res.data['data'];
    } catch (e) {
      console.error(e);
    }
  };

  getLine = async id_line => {
    console.log('id_line', id_line);
    try {
      const res = await req(`lines/get_line/${id_line}`);
      return res.data['data'];
    } catch (e) {
      console.error(e);
    }
  };

  getAllTasks = async countPage => {
    try {
      const allManualLine = await req(
        'lines/?size=100&number=0&is_manual=True',
      );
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
      console.log('linelineline', res.data['data']);
      return res.data['data']['response'];
    } catch (e) {
      console.error(e);
    }
  };

  getAllTasksCreateAggregate = async url => {
    try {
      const res = await req(`tasks/unified_query${url}`);
      console.log(
        '-+-+-+ getAllTasksCreateAggregate -+-+-+',
        res.data['data']['response'],
      );
      return res.data['data']['response'];
    } catch (e) {
      console.error(e);
    }
  };

  getTask = async task => {
    try {
      const res = await req(`tasks/unified_query?tasks=${task}`);
      console.log('==== getTask ====', res.data.data.response[0]);
      return res.data['data']['response'][0];
    } catch (e) {
      console.error('getTask', e);
    }
  };
  patchDM = async (dm_id, obj, event) => {
    try {
      const res = await req.patch(
        `dm/dm?dm_id=${encodeURIComponent(dm_id)}`,
        obj,
      );
      console.log(res);
      if (res.status === 200 && event === 'verified') {
        await this.updateCountTask(obj.taskid, event);
        await state.writeScanMessage(`КМ "${dm_id}" - успешно отсканирован`);
      }
      console.log('---------patchDM----------', res.data);
      return res.status;
    } catch (e) {
      console.error(e);
      state.setScanAllowed(true);
    }
  };

  patchAggrCount = async obj => {
    try {
      const res = await req.patch(
        `/task_aggr_count_data/?taskid=${state_aggregation.aggregationCollection.task}&level=${state_aggregation.aggregationCollection.level}`,
        obj,
      );
      console.log(res.data);
    } catch (e) {
      console.error(e);
    }
  };

  postDM = async obj => {
    try {
      const res = await req.post('dm', obj);
      console.log('=== dm ===>', res);
    } catch (e) {
      console.log(e);
    }
  };

  patchListDM = async obj => {
    try {
      const res = await req.patch('dm/list_dm', obj);
      console.log('patchListDM', res.data);
    } catch (e) {
      console.error(e);
    }
  };

  updateCountTask = async (id, event) => {
    const countObj = {
      [`${event}`]: state.count_verification + 1,
    };
    try {
      const res = await req.patch(`task_count_data/${id}`, countObj);
      state.countIncrementVerification();
    } catch (e) {
      console.error('patchDM', e);
    }
  };

  updateTask = async (taskid, obj) => {
    try {
      const res = await req.patch(`tasks/${taskid}`, obj);
    } catch (e) {
      console.error(e);
    }
  };

  getFactoryID = async () => {
    const res = await req('factory_numbers');
    return res.data.data.response;
  };

  getAggregateList = async agrid => {
    try {
      const res = await req(
        `dm?size=${state.size_response}&aggregate=${encodeURIComponent(agrid)}`,
      );
      return res.data['data']['response'];
    } catch (e) {
      console.error('getTask', e);
    }
  };

  getAllAggregates = async agrid => {
    try {
      const res = await req(
        `aggregate/?size=${
          state.size_response
        }&number=0&parent_id=${encodeURIComponent(agrid)}`,
      );
      return res.data['data']['response'];
    } catch (e) {
      console.error(e);
    }
  };

  getAggregationID = async id => {
    const resAggr = await req(
      `aggregate/unit_id?unit_id=${encodeURIComponent(id)}`,
    );
    console.log('resAggr.data', resAggr, id);
    if (resAggr !== undefined) {
      return resAggr.data['data'];
    } else {
      return undefined;
    }
  };

  upDateAggregationID = async (id, obj) => {
    try {
      const resAggr = await req.patch(
        `aggregate/unit_id?unit_id=${encodeURIComponent(id)}`,
        obj,
      );
      console.log('resAggr.data', resAggr.data);
    } catch (e) {
      console.error(e);
    }
  };
  // Не работает
  // upDateAggregationListID = async obj => {
  //   try {
  //     const resAggr = await req.patch('aggregate/list_unit_id', obj);
  //     console.log('resAggr.data', resAggr.data);
  //   } catch (e) {
  //     console.error(e);
  //   }
  // };

  getAggregateLevel = async agrid => {
    const res = await this.getAggregationID(agrid);
    console.log('res 0', res);
    if (res === undefined) {
      console.log('res 1');
      const freeDM = await this.dmInfo(agrid);
      if (JSON.stringify(freeDM) === '{}') {
        console.log('КМ отсутствует в БД');
        return null;
      } else {
        console.log('freeDM', freeDM, state_aggregation.type_aggretion);
        if (freeDM.status === 50) {
          state.visibleMessageServer(
            true,
            `КМ ${freeDM.dm} помечена как брак.`,
          );
          return null;
        }
        if (
          state_aggregation.type_aggretion === 'new' &&
          freeDM.aggregate !== null
        ) {
          state.visibleMessageServer(
            true,
            `КМ ${freeDM.dm} уже находится в агрегате.`,
          );
          return null;
        }
        console.log('freeDM', freeDM);
        return freeDM;
      }
    } else {
      if (
        state_aggregation.type_aggretion === 'new' &&
        res.parent_id !== null
      ) {
        console.log('res 2 res 2');
        state.visibleMessageServer(
          true,
          `КМ ${res.unit_id} уже находится в агрегате.`,
        );
        return null;
      }
      console.log('res 3 res 3');
      return res;
    }
    // } catch (e) {
    //   console.error('getAggregateLevel', e);
    // }
  };

  // Генерация кодо агрегации

  codegenAggrDmc = async () => {
    const res = await reqAggr.post(
      `codegen/dmc?aggregation_level=${state_aggregation.aggregationCollection.level}&product_gtin=${state_aggregation.aggregationCollection.gtin}&line_id=${state_aggregation.aggregationCollection.line}`,
    );
    console.log(
      `'res.data['data'] codegenAggrDmc'`,
      res.data['data'],
      `codegen/dmc?aggregation_level=${state_aggregation.aggregationCollection.level}&product_gtin=${state_aggregation.aggregationCollection.gtin}&line_id=${state_aggregation.aggregationCollection.line}`,
    );
    return res.data['data'].code;
  };

  codegenAggrSscc = async () => {
    const res = await reqAggr.post(
      `codegen/sscc?aggregation_level=${state_aggregation.aggregationCollection.level}`,
    );
    console.log(
      "res.data['data'].code",
      'codegenAggrSscc',
      res.data['data'].code,
    );
    return res.data['data'].code;
  };

  codegenAggrKigu = async () => {
    try {
      const res = await reqAggr.post(
        `codegen/kigu?task_id=${state_aggregation.aggregationCollection.task}`,
      );
      console.log('codegenAggrKigu');
      return res.data['data'].code;
    } catch (e) {
      console.error(e);
    }
  };

  tsdPrinting = async print => {
    try {
      const res = await axios.post(
        `http://${async_state.server}:${async_state.port_print_station}/api/v1/printing`,
        print,
      );
      console.log(' === tsdPrinting ====>', JSON.parse(res));
    } catch (e) {
      if (axios.isAxiosError(e)) {
        const err = e.toJSON();
        console.error(' errrrrrr', err, e.request._response);
        if (err.status === 404) {
          state.visibleMessageServer(true, 'Ошибка! 404');
          return;
        } else if (err.status === 422) {
          state.visibleMessageServer(
            false,
            // 'Печать невозможна! Убедитесь, установлен ли у вас редактор этикеток DMC!',
            e.request._response.message,
          );
        } else if (err.message === 'Network Error') {
          state.visibleMessageServer(false, 'printing Network Error');
        } else {
          state.visibleMessageServer(true, String(e.request._response));
        }
      }
    } finally {
      console.log('printing_in_progress', state.printing_in_progress);
      state.setPrintingInProgress(false);
    }
  };

  postAggregation = async () => {
    // let errorPost;
    const aggr = state_aggregation.aggregationCollection.aggr_dm.replace(
      /(93.*)|(91.*)|(92.*)/g,
      '',
    );
    const checkAggrIDinBD = await this.getAggregationID(aggr);

    if (checkAggrIDinBD) {
      try {
        const res = await this.patchAggregate(aggr, {
          status: 30,
          number_in_task:
            state_aggregation.aggregationCollection.complete_size_aggregat,
        });
        console.log(res, 'postAggregation res checkAggrIDinBD');
      } catch (e) {
        console.error(e);
      }
    } else {
      try {
        const dateZ = new Date();
        const dateString = JSON.stringify(dateZ);
        const date = dateString.replace(/.d*Z/g, '');
        console.log(JSON.parse(date));
        const res = await axios.post(
          `http://${async_state.server}:${async_state.port}/api/v2/aggregate`,
          {
            unit_id: aggr,
            level: state_aggregation.aggregationCollection.level,
            taskid: state_aggregation.aggregationCollection.task,
            emission_date: JSON.parse(date),
            status: 30,
            datetime: JSON.parse(date),
            number_in_task:
              state_aggregation.aggregationCollection.complete_size_aggregat,
          },
        );
        console.log('bbbbbbbbbbbbbbbbbpost', res);
      } catch (e) {
        console.error(e);
      }
    }
    // console.log('bbbbbbbbbbbbbbbbbbbbb', 1);
    // const dateZ = new Date();
    // const dateString = JSON.stringify(dateZ);
    // const date = dateString.replace(/.d*Z/g, '');
    // console.log(JSON.parse(date));
    // try {
    //   console.log('bbbbbbbbbbbbbbbbbbbbb', 2);
    //   // const res = await axios.post(
    //   //   `http://${async_state.server}:${async_state.port}/api/v2/aggregate`,
    //   //   {
    //   //     unit_id: aggr,
    //   //     level: state_aggregation.aggregationCollection.level,
    //   //     taskid: state_aggregation.aggregationCollection.task,
    //   //     emission_date: JSON.parse(date),
    //   //     status: 30,
    //   //     datetime: JSON.parse(date),
    //   //     number_in_task:
    //   //       state_aggregation.aggregationCollection.complete_size_aggregat,
    //   //   },
    //   // );
    //   // console.log('bbbbbbbbbbbbbbbbbpost', res);
    //   return res.status;
    // } catch (e) {
    //   console.log('eeeeeagreeee', e);
    //   if (axios.isAxiosError(e)) {
    //     console.log('postAggregation ****', JSON.stringify(e));
    //     errorPost = e.response.status;
    //   }
    // }
    // finally {
    //   console.log('errorPost errorPost errorPost', errorPost);
    //   if (errorPost === 400) {
    //     const res = await this.patchAggregate(
    //       state_aggregation.aggregationCollection.aggr_dm,
    //       {
    //         status: 30,
    //         number_in_task:
    //           state_aggregation.aggregationCollection.complete_size_aggregat,
    //       },
    //     );
    //   }
    // }
  };

  patchAggregate = async (aggr_dm, data) => {
    try {
      const res = await req.patch(
        `aggregate/unit_id?unit_id=${encodeURIComponent(
          aggr_dm.replace(/(93.*)|(91.*)|(92.*)/g, ''),
        )}`,
        data,
      );
    } catch (e) {
      console.error(e);
    }
  };

  buildAggregate = async (group, aggregat) => {
    try {
      const content_dm = [];
      group.forEach(a => {
        content_dm.push(a.dm);
      });
      const res = await req.post('build_aggregate/', {
        level: state_aggregation.aggregationCollection.level,
        parent: aggregat,
        content: content_dm,
      });
    } catch (e) {
      console.error(e);
    }
  };

  // Получить юникодшаблона
  getCodeTemplate = async (id, printer, type) => {
    try {
      // const res = await axios(
      //   `http://${async_state.server}:${async_state.port_print_station}/api/v1/trial_printing/get_template/${id}`,
      // );
      state.serverPing(true);
      console.log(id, printer, type, 'getCodeTemplate');
      const res = await axios.post(
        `http://${async_state.server}:${async_state.port_print_station}/api/v1/printing/str_template`,
        {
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
        },
      );
      console.log('getCodeTemplate res', res.data);
      return res.data.data;
    } catch (e) {
      console.error('getCodeTemplate errr', e);
      state.serverPing(false);
      if (axios.isAxiosError(e)) {
        const err = e.toJSON();
        console.error(err);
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
        // if (err.message === 'Network Error') {
        //   state.visibleMessageServer(
        //     false,
        //     'Печать невозможна! Не установлен редактор этикеток DMC!',
        //   );
        // }
      }
    }
  };
  crptStatus = async id => {
    try {
      const res = await req(`crpt_code_status/?code=${encodeURIComponent(id)}`);
      return res.data.data[`${id}`][0];
    } catch (e) {
      console.error(e);
      return 'Не удалось получить статус';
    }
  };

  getUnusedPrinters = async () => {
    try {
      const printers = await req('printers/?unused=true&size=100&number=0');
      // console.log('getUnusedPrinters', printers.data.data.response);
      return printers.data.data.response;
    } catch (e) {
      console.log(error);
    }
  };

  pingRePrinter = async () => {
    try {
      const printer = JSON.parse(async_state.printer_reprinting);
      state.serverPing(true);
      console.log('printeeeeeer', printer.type);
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
      const res = await axios.post(
        `http://${async_state.server}:${async_state.port_print_station}/api/v1/trial_printing/ping`,
        {
          host: printer.host,
          port: printer.port,
          type_printer: lang_printer,
        },
      );
      console.log('reeeeeeees pingRePrinter', res.data);
      if (res.data.success) {
        if (res.data.data !== 'Готов к работе') {
          state.visibleMessageServer(true, `Ошибка принтера. ${res.data.data}`);
        } else {
          state.visibleMessageServer(
            true,
            `Ответ от принтера. ${res.data.data}`,
          );
        }
      }
      return res.data.data;
    } catch (e) {
      console.error('pingRePrinter', e);
      return state.visibleMessageServer(
        true,
        'Ответ от принтера не получен. Возможные ошибки: 1. Принтер выключен. 2. На принтере отсутствует подключение к локальной сети',
      );
    } finally {
      state.serverPing(false);
    }
  };
}
export default new apiRequest();
