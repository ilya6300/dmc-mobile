import axios from 'axios';
import async_state from '../state/async_state';
import state from '../state/state';
import audio_state from '../state/audio_state';
import DeviceInfo from 'react-native-device-info';

export const req = axios.create({
  baseURL: async_state.url,
});

req.interceptors.request.use(async config => {
  const deviceId = await DeviceInfo.getAndroidId();
  if (deviceId) {
    config.headers['dmc-client-type'] = 'TSD';
    config.headers['dmc-client-id'] = deviceId;
  }
  if (config.url !== 'dmc_db_version') {
    state.serverPing(true);
  }
  return config;
});

req.interceptors.response.use(
  config => {
    state.setServerStatus(config.status);
    state.serverPing(false);
    state.setPingIndicator(true);
    if (config.status === 200 && config.config.url === 'dmc_db_version') {
      state.setErrorPing(false);
      state.setParameters('audio_error', true);
    }
    return config;
  },
  e => {
    state.serverPing(false);
    if (axios.isAxiosError(e)) {
      const err = e.toJSON();
      if (err.status === 404) {
        console.error('=== req == err =>', err);
        return;
      }
      if (e.code === 'ERR_NETWORK') {
        state.setPingIndicator(false);
        console.error('err_network');
        state.setErrorPing(true);
        if (state.audio_error) {
          audio_state.soundNoConnection();
          state.setParameters('audio_error', false);
        }
        state.setServerStatus(0);
        return state.visibleMessageServer(
          true,
          'Ошибка! Подключение к серверу отсутвует!',
        );
      }
    }
  },
);

export const reqAggr = axios.create({
  baseURL: async_state.url,
});

reqAggr.interceptors.request.use(config => {
  state.serverPing(true);
  return config;
});

reqAggr.interceptors.response.use(
  config => {
    state.setServerStatus(config.status);
    state.serverPing(false);
    return config;
  },
  e => {
    state.serverPing(false);
    if (axios.isAxiosError(e)) {
      const err = e.toJSON();
      console.error('err 404', err);
      if (err.status === 404) {
        console.error('err 404', err);
        return state.visibleMessageServer(true, 'Объект не найден в БД');
      }
      if (e.code === 'ERR_NETWORK') {
        audio_state.soundNoConnection();
        state.setServerStatus(0);
        return state.visibleMessageServer(
          true,
          'Ошибка! Подключение к серверу отсутвует!',
        );
      }
      throw e;
    }
  },
);
