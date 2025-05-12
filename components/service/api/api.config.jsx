import axios from 'axios';
import async_state from '../state/async_state';
import state from '../state/state';
import audio_state from '../state/audio_state';
import DeviceInfo from 'react-native-device-info';
import axiosRetry from 'axios-retry';

export const req = axios.create({
  baseURL: async_state.url,
});
axiosRetry(req, {retries: 10});
axiosRetry(req, {
  retryDelay: retryCount => {
    console.log(retryCount);
    state.setErrorPing(true);
    return retryCount * 1000;
  },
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
  async e => {
    state.serverPing(false);
    // Если есть конфиг и свойство __isRetryRequest, значит это повторная попытка
    if (e.config && e.config.__isRetryRequest) {
      // Пропускаем обработку, если это промежуточная попытка
      return Promise.reject(error);
    }
    if (axios.isAxiosError(e)) {
      const err = e.toJSON();
      if (err.status === 404) {
        console.error('=== req == err =>', err);
        Promise.reject(e);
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
        // state.visibleMessageServer(
        //   true,
        //   'Ошибка! Подключение к серверу отсутвует!',
        // );
      }
    }
    return Promise.reject(e);
  },
);

export const reqAggr = axios.create({
  baseURL: async_state.url,
});
axiosRetry(reqAggr, {retries: 10});
axiosRetry(reqAggr, {
  retryDelay: retryCount => {
    console.log(retryCount);
    state.setErrorPing(true);
    return retryCount * 1000;
  },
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
    // Пропускаем промежуточные попытки
    if (e.config && e.config.__isRetryRequest) {
      return Promise.reject(e);
    }
    if (axios.isAxiosError(e)) {
      const err = e.toJSON();
      console.error('err 404', err);
      if (err.status === 404) {
        console.error('err 404', err);
        if (!state.error_ping) {
          state.visibleMessageServer(true, 'Объект не найден в БД');
        } else {
          state.visibleMessageServer(true, 'Нет подключения к БД');
        }
      }
      if (e.code === 'ERR_NETWORK') {
        audio_state.soundNoConnection();
        state.setServerStatus(0);
        // state.visibleMessageServer(
        //   true,
        //   'Ошибка! Подключение к серверу отсутвует!',
        // );
      }
      throw e;
    }
    return Promise.reject(e);
  },
);
