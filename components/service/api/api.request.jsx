import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';
import state from '../state/state';

class apiRequest {
  congigUrl = async () => {
    const server = await AsyncStorage.getItem('server');
    const port = await AsyncStorage.getItem('port');
    return `http://${server}:${port}/api/v2/`;
  };

  testServer = async () => {
    try {
      const res = await axios.get(
        `${await this.congigUrl()}dm/dm?dm_id=${'dm_id'}`,
        {timeout: 4000},
      );
      console.log(res.data.success);
      return res.data.success;
    } catch (e) {
      if (axios.isAxiosError(e)) {
        console.error('axios.isAxiosError(e)', e);
      }
      console.error('error', e);
    }
  };

  dmInfo = async dm_id => {
    const dm = await dm_id.replace(/.*/g, '');
    try {
      const url = `${await this.congigUrl()}dm/dm?dm_id=${encodeURIComponent(
        dm,
      )}`;
      const res = await axios.get(url);
      console.log('dmInfo', res.data);
      return res.data['data'];
    } catch (e) {
      console.error(e);
    }
  };
  getGtin = async gtin => {
    try {
      const res = await axios.get(`${await this.congigUrl()}products/${gtin}`);
      return res.data['data'];
    } catch (e) {
      console.error(e);
    }
  };
  getAllTasks = async (size, page) => {
    try {
      const res = await axios.get(
        `${await this.congigUrl()}tasks/unified_query?size=${size}&number=${page}&where_filter=WHERE%20tasks.line%20is%20not%20null%20AND%20tasks.status%20in%20(6,%207)`,
      );
      return res.data['data']['response'];
    } catch (e) {
      console.error(e);
    }
  };
  getTask = async task => {
    try {
      const res = await axios.get(
        `${await this.congigUrl()}tasks/unified_query?tasks=${task}`,
      );
      console.log(res.data['data']['response'][0]);
      return res.data['data']['response'][0];
    } catch (e) {
      console.log('getTask', e);
    }
    // console.log(task);
    // try {
    //   const res = await axios.get(`${await this.congigUrl()}tasks/${task}`);
    //   console.log('Задание получено ======>', res.data['data']);
    //   return res.data['data'];
    // } catch (e) {
    //   console.error('Неудача getTask', e);
    // }
  };
  patchDM = async (dm_id, obj) => {
    try {
      const res = await axios.patch(
        `${await this.congigUrl()}dm/dm?dm_id=${encodeURIComponent(dm_id)}`,
        obj,
      );
      console.log(res);
      return res.status;
    } catch (e) {
      console.error(e);
    }
  };

  updateCountTask = async (id, event, count) => {
    const countObj = {
      [`${event}`]: count,
    };
    try {
      const res = await axios.patch(
        `${await this.congigUrl()}task_count_data/${id}`,
        countObj,
      );
      console.log('patchDM', res.status);
      if (res.status === 200 && event === 'verified') {
        state.countIncrementVerification();
      }
    } catch (e) {
      console.error('patchDM', e);
    }
  };
  updateTask = async (taskid, obj) => {
    try {
      const res = await axios.patch(
        `${await this.congigUrl()}tasks/${taskid}`,
        obj,
      );
      console.log(res);
    } catch (e) {
      console.log(e);
    }
  };
}
export default new apiRequest();
