import axios from 'axios';
import state from '../state/state';
import state_aggregation from '../state/state_aggregation';
import {req, reqAggr} from './api.config';
import audio_state from '../state/audio_state';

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

  getAllTasks = async url => {
    try {
      const res = await req(`tasks/unified_query?${url}`);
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
      console.log(res);
      if (res.status === 200 && event === 'verified') {
        this.updateCountTask(obj.taskid, event);
        await state.writeScanMessage(`КМ "${dm_id}" - успешно отсканирован`);
      }
      console.log('---------patchDM----------', res.data);
      return res.status;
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

  getAggregateList = async agrid => {
    try {
      const res = await req(
        `dm?size=${state.size_response}&aggregate=${encodeURIComponent(agrid)}`,
      );
      // console.log('!!!!!!!!! !!!!!!!!   !!!!!!!!!!!!', res.data['data']);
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
      // console.log('!!!!!!!!! !!!!!!!!   !!!!!!!!!!!!', res.data['data']);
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
    console.log(`'res.data['data'].code'`, res.data['data'].code);
    return res.data['data'].code;
  };

  codegenAggrSscc = async () => {
    const res = await reqAggr.post(
      `codegen/sscc?aggregation_level=${state_aggregation.aggregationCollection.level}`,
    );
    console.log("res.data['data'].code", res.data['data'].code);
    return res.data['data'].code;
  };

  codegenAggrKigu = async () => {
    const res = await reqAggr.post(
      `codegen/kigu?task_id=${state_aggregation.aggregationCollection.task}`,
    );
    return res.data['data'].code;
  };

  tsdPrinting = async print => {
    try {
      console.log('http://10.76.8.46:8033/api/v1/printing print', print);
      const res = await axios.post(
        `http://10.76.8.46:8033/api/v1/printing`,
        print,
      );
      console.log('http://10.76.8.46:8033/api/v1/printing res', res);
    } catch (e) {
      console.error('http://10.76.8.46:8033/api/v1/printing error', e);
      if (axios.isAxiosError(e)) {
        const err = e.toJSON();
        if (err.status === 404) {
          return;
        }
        if (e.code === 'ERR_NETWORK') {
          audio_state.soundNoConnection();
          state.setServerStatus(0);
          return state.visibleMessageServer(
            true,
            'Ошибка! Подключение к серверу отсутвует!',
          );
        }
      }
    } finally {
      console.log('printing_in_progress', state.printing_in_progress);
      state.setPrintingInProgress(false);
    }
  };

  postAggregation = async () => {
    const dateZ = new Date();
    const dateString = JSON.stringify(dateZ);
    const date = dateString.replace(/.d*Z/g, '');
    console.log(JSON.parse(date));
    try {
      const res = await axios.post(
        'http://10.76.10.102:8025/api/v2/aggregate',
        {
          unit_id: state_aggregation.aggregationCollection.aggr_dm,
          level: state_aggregation.aggregationCollection.level,
          taskid: state_aggregation.aggregationCollection.task,
          emission_date: JSON.parse(date),
          status: 30,
          datetime: JSON.parse(date),
        },
      );
      // console.log('bbbbbbbbbbbbbbbbbbbbb', res);
      return res.status;
    } catch (e) {
      if (axios.isAxiosError(e)) {
        console.log(e.message, e.response);
      }
      console.error(e);
    }
  };

  buildAggregate = async (group, aggregat) => {
    try {
      // if (!old_aggregate) {
      //   await this.postAggregation();
      // }

      const content_dm = [];
      group.forEach(a => {
        // if (a.new === true) {
        content_dm.push(a.dm);
        // }
      });
      console.log({
        level: state_aggregation.aggregationCollection.level,
        parent: aggregat,
        content: content_dm,
      });
      const res = await req.post('build_aggregate/', {
        level: state_aggregation.aggregationCollection.level,
        parent: aggregat,
        content: content_dm,
      });
      console.log(
        '=========++++++++++++++===========',
        state_aggregation.aggregationCollection,
        content_dm,
      );
      console.log(res.data);
    } catch (e) {
      console.error(e);
    }
  };
}
export default new apiRequest();
