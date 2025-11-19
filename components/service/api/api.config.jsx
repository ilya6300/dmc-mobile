import axios from 'axios';
import async_state from '../state/async_state';
import state from '../state/state';
import audio_state from '../state/audio_state';
import DeviceInfo from 'react-native-device-info';
import axiosRetry from 'axios-retry';
import { FileLogger, LogLevel } from 'react-native-file-logger';

export const req = axios.create({
  baseURL: async_state.url,
  timeout: 5000,
});
axiosRetry(req, {
  retries: 3,
  // Повторять при любых сетевых ошибках (включая ERR_NETWORK)
  retryCondition: error => {
    return (
      axiosRetry.isNetworkError(error) ||
      axiosRetry.isRetryableError(error) ||
      error.code === 'ERR_NETWORK' ||
      error.code === 'ECONNABORTED'
    );
  },
  retryDelay: (retryCount, error) => {
    if (retryCount === 1) {
      state.serverPing(true);
    }
    return 300;
  },
  // Важно: обрабатываем мгновенные сетевые ошибки
  shouldResetTimeout: true,
});

req.interceptors.request.use(async config => {
  const deviceId = await DeviceInfo.getAndroidId();
  if (deviceId) {
    config.headers['dmc-client-type'] = 'TSD';
    config.headers['dmc-client-id'] = deviceId;
  }
  if (config.url !== 'dmc_db_version' && !config.__retryCount) {
    state.serverPing(true);
  }
  if (config.url !== 'dmc_db_version') {
    console.log(
      `Запрос по api - ${config.baseURL}${config.url}.`,
      config.data ? `Переданные данные ${JSON.stringify(config.data)}` : '',
    );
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
    if (async_state.dubug_mode) {
      console.debug(config.data.data);
    }
    return config;
  },
  async e => {
    console.log('api config error', error.response);
    state.serverPing(false);
    if (axios.isAxiosError(e)) {
      console.log('api config error isAxiosError', e);
      if (e.code === 'ERR_NETWORK') {
        state.setPingIndicator(false);
        state.setErrorPing(true);
        if (state.audio_error) {
          audio_state.soundNoConnection();
          state.setParameters('audio_error', false);
        }
        state.setServerStatus(0);
      }
    }
    return Promise.reject(e);
  },
);

export const reqAggr = axios.create({
  baseURL: async_state.url,
});
axiosRetry(reqAggr, {
  retries: 3,
  retryCondition: error => {
    return (
      axiosRetry.isNetworkError(error) ||
      axiosRetry.isRetryableError(error) ||
      error.code === 'ERR_NETWORK' ||
      error.code === 'ECONNABORTED'
    );
  },
  retryDelay: (retryCount, error) => {
    if (retryCount === 1) {
      // Первая повторная попытка
      state.serverPing(true);
    }
    return 300;
  },
  // Важно: обрабатываем мгновенные сетевые ошибки
  shouldResetTimeout: true,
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
    console.log('api config error', e);
    state.serverPing(false);
    if (axios.isAxiosError(e)) {
      if (e.code === 'ERR_NETWORK') {
        audio_state.soundNoConnection();
        state.setServerStatus(0);
      }
    }

    return Promise.reject(e);
  },
);
