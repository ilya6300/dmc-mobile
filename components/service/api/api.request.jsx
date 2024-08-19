import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';

class apiRequest {
  congigUrl = async () => {
    const server = await AsyncStorage.getItem('server');
    const port = await AsyncStorage.getItem('port');
    return `http://${server}:${port}/api/v2/`;
  };

  testServer = async () => {
    try {
      // console.log(`${await this.congigUrl()}dm/`);
      const res = await axios.get(
        `${await this.congigUrl()}dm/dm?dm_id=${'dm_id'}`,
        {timeout: 4000},
      );
      //   Alert.alert('res', JSON.stringify(res.data));
      //   Alert.alert(`${await this.congigUrl()}dm/dm?dm_id=${'dm_id'}`);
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
    console.log('dm_id', dm_id);
    try {
      const res = await axios.get(
        `${await this.congigUrl()}dm/dm?dm_id=${dm_id}`,
      );
      console.log('dmInfo', res.data['data']);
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
  getTask = async task => {
    try {
      const res = await axios.get(`${await this.congigUrl()}tasks/${task}`);
      console.log(res.data['data']);
      return res.data['data'];
    } catch (e) {
      console.error(e);
    }
  };
}
export default new apiRequest();
