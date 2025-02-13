import axios from 'axios';
import state from '../state/state';
import state_aggregation from '../state/state_aggregation';
import {req, reqAggr} from './api.config';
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
      return res.data['data']['response'];
    } catch (e) {
      console.error(e);
    }
  };

  getAllTasksCreateAggregate = async url => {
    try {
      const res = await req(`tasks/unified_query${url}`);
      return res.data['data']['response'];
    } catch (e) {
      console.error(e);
    }
  };

  getTask = async task => {
    try {
      const res = await req(`tasks/unified_query?tasks=${task}`);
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
      if (res.status === 200 && event === 'verified') {
        await this.updateCountTask(obj.taskid, event);
        await state.writeScanMessage(`КМ "${dm_id}" - успешно отсканирован`);
      }
      return res.status;
    } catch (e) {
      console.error(e);
      state.setScanAllowed(true);
    }
  };

  patchAggrCount = async obj => {
    try {
      await req.patch(
        `/task_aggr_count_data/?taskid=${state_aggregation.aggregationCollection.task}&level=${state_aggregation.aggregationCollection.level}`,
        obj,
      );
    } catch (e) {
      console.error(e);
    }
  };

  postDM = async obj => {
    try {
      await req.post('dm', obj);
    } catch (e) {
      console.error(e);
    }
  };

  patchListDM = async obj => {
    try {
      await req.patch('dm/list_dm', obj);
    } catch (e) {
      console.error(e);
    }
  };

  updateCountTask = async (id, event) => {
    const countObj = {
      [`${event}`]: state.count_verification + 1,
    };
    try {
      await req.patch(`task_count_data/${id}`, countObj);
      state.countIncrementVerification();
    } catch (e) {
      console.error('patchDM', e);
    }
  };

  updateTask = async (taskid, obj) => {
    try {
      await req.patch(`tasks/${taskid}`, obj);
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
    if (resAggr !== undefined) {
      return resAggr.data['data'];
    } else {
      return undefined;
    }
  };

  upDateAggregationID = async (id, obj) => {
    try {
      await req.patch(
        `aggregate/unit_id?unit_id=${encodeURIComponent(id)}`,
        obj,
      );
    } catch (e) {
      console.error(e);
    }
  };

  getAggregateLevel = async agrid => {
    const res = await this.getAggregationID(agrid);
    if (res === undefined) {
      const freeDM = await this.dmInfo(agrid);
      if (JSON.stringify(freeDM) === '{}') {
        return null;
      } else {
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
  };

  // Генерация кодо агрегации

  codegenAggrDmc = async () => {
    const res = await reqAggr.post(
      `codegen/dmc?aggregation_level=${state_aggregation.aggregationCollection.level}&product_gtin=${state_aggregation.aggregationCollection.gtin}&line_id=${state_aggregation.aggregationCollection.line}`,
    );
    return res.data['data'].code;
  };

  codegenAggrSscc = async () => {
    const res = await reqAggr.post(
      `codegen/sscc?aggregation_level=${state_aggregation.aggregationCollection.level}`,
    );
    return res.data['data'].code;
  };

  codegenAggrKigu = async () => {
    try {
      const res = await reqAggr.post(
        `codegen/kigu?task_id=${state_aggregation.aggregationCollection.task}`,
      );
      return res.data['data'].code;
    } catch (e) {
      console.error(e);
    }
  };

  tsdPrinting = async print => {
    if (!state.printing_in_progress) {
      return;
    }
    try {
      await axios.post(
        `http://${async_state.server}:${async_state.port_print_station}/api/v1/printing`,
        print,
        {
          timeout: 800,
        },
      );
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
      state.setPrintingInProgress(false);
    }
  };

  postAggregation = async () => {
    const aggr = state_aggregation.aggregationCollection.aggr_dm.replace(
      /(93.*)|(91.*)|(92.*)/g,
      '',
    );
    const checkAggrIDinBD = await this.getAggregationID(aggr);

    if (checkAggrIDinBD) {
      try {
        await this.patchAggregate(aggr, {
          status: 30,
          number_in_task:
            state_aggregation.aggregationCollection.complete_size_aggregat,
        });
      } catch (e) {
        console.error(e);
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
            level: state_aggregation.aggregationCollection.level,
            taskid: state_aggregation.aggregationCollection.task,
            emission_date: JSON.parse(date),
            status: 30,
            datetime: JSON.parse(date),
            number_in_task:
              state_aggregation.aggregationCollection.complete_size_aggregat,
          },
        );
      } catch (e) {
        console.error(e);
      }
    }
  };

  patchAggregate = async (aggr_dm, data) => {
    try {
      await req.patch(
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
      await req.post('build_aggregate/', {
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
      state.serverPing(true);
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
      return printers.data.data.response;
    } catch (e) {
      console.error(error);
    }
  };

  pingRePrinter = async () => {
    try {
      const printer = JSON.parse(async_state.printer_reprinting);
      state.serverPing(true);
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
