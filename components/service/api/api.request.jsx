import state from '../state/state';
import {req} from './api.config';

class apiRequest {
  testServer = async () => {
    const res = await req(`dm/dm?dm_id=${'dm_id'}`, {timeout: 3000});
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
      console.log('getTask', e);
    }
  };
  patchDM = async (dm_id, obj, event) => {
    try {
      const res = await req.patch(
        `dm/dm?dm_id=${encodeURIComponent(dm_id)}`,
        obj,
      );
      if (res.status === 200 && event === 'verified') {
        this.updateCountTask(obj.taskid, event);
        await state.writeScanMessage(`КМ "${dm_id}" - успешно отсканирован`);
      }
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
      console.log(e);
    }
  };

  getAggregateList = async agrid => {
    try {
      const res = await req(
        `dm?size=${state.size_response}&aggregate=${encodeURIComponent(agrid)}`,
      );
      return res.data['data']['response'];
    } catch (e) {
      console.log('getTask', e);
    }
  };

  getAggregateLevel = async agrid => {
    try {
      const res = await req(
        `aggregate/unit_id?unit_id=${encodeURIComponent(agrid)}`,
      );
      return res.data['data'];
    } catch (e) {
      console.error(e);
    }
  };
}
export default new apiRequest();
