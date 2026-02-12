import axios from 'axios';
import async_state from '../state/async_state';
import state from '../state/state';
import audio_state from '../state/audio_state';
import DeviceInfo from 'react-native-device-info';
import axiosRetry from 'axios-retry';
import { FileLogger, LogLevel } from 'react-native-file-logger';

// обработка успешных ответов с сервера
const writeResponse = res => {
  if (res?.data) {
    console.log(message);
    console.log(res?.data);
  } else {
    console.log(message, res);
  }
};

// обработка ошибок с сервера
const writeErrorResponse = res => {
  const url = res?.config?.url;
  // Поиск на res.data.data = строка
  if (typeof res?.data?.data === 'string') {
    console.log(message, url);
    console.log(res?.data?.data);
  } else {
    console.log(message, res);
  }
};

// Основной класс для большенства запросов по api
export const req = axios.create({
  baseURL: async_state.url,
  timeout: 5000,
});
axiosRetry(req, {
  retries: 5,
  // Повторять при любых сетевых ошибках (включая ERR_NETWORK)
  retryCondition: error => {
    return (
      axiosRetry.isNetworkError(error) ||
      axiosRetry.isRetryableError(error) ||
      error.code === 'ERR_NETWORK' ||
      error.code === 'ECONNABORTED'
    );
  },
  retryDelay: () => {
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
    if (
      config.status === 200 &&
      config.config.url === 'dmc_db_version' &&
      config.config.url === 'print_templates/?size=300'
    ) {
      state.setErrorPing(false);
      if (async_state.debug_mode) {
        writeResponse(config.data);
      }
    }

    return config;
  },
  async e => {
    writeErrorResponse(e.response);
    state.serverPing(false);
    if (axios.isAxiosError(e)) {
      if (e.code === 'ERR_NETWORK') {
        state.setPingIndicator(false);
        state.setErrorPing(true);
        state.setServerStatus(0);
      }
    }
    return Promise.reject(e);
  },
);

// Запрос на получение кода агрегата api 8026
export const reqAggr = axios.create({
  baseURL: async_state.url_aggr,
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
  retryDelay: () => {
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
    if (async_state.debug_mode) {
      writeResponse(config.data);
    }
    return config;
  },
  e => {
    writeErrorResponse(e.response);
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

// Класс для обмена с принетром
export const reqPrinter = axios.create({
  baseURL: async_state.url_printer,
  timeout: 3000,
});
axiosRetry(reqPrinter, {
  retries: 5,
  // Повторять при любых сетевых ошибках (включая ERR_NETWORK)
  retryCondition: error => {
    return (
      axiosRetry.isNetworkError(error) ||
      axiosRetry.isRetryableError(error) ||
      error.code === 'ERR_NETWORK' ||
      error.code === 'ECONNABORTED'
    );
  },
  retryDelay: () => {
    return 500;
  },
  // Важно: обрабатываем мгновенные сетевые ошибки
  shouldResetTimeout: true,
});
reqPrinter.interceptors.request.use(async config => {
  state.serverPing(true);
  return config;
});
reqPrinter.interceptors.response.use(
  config => {
    state.setServerStatus(config.status);
    state.serverPing(false);
    state.setPingIndicator(true);
    state.setErrorPing(false);

    if (async_state.debug_mode) {
      writeResponse(config.data);
    }
    return config;
  },
  async e => {
    writeErrorResponse(e.response);
    state.serverPing(false);
    if (axios.isAxiosError(e)) {
      if (e.code === 'ERR_NETWORK') {
        state.setPingIndicator(false);
        state.setErrorPing(true);
        state.setServerStatus(0);
      }
    }
    return Promise.reject(e);
  },
);

// Ютрейс
// Основной класс для большенства запросов по api
export const reqUtrace = axios.create({
  // baseURL: async_state.url,
  baseURL: 'http://10.76.10.145:8025/api/v2/',

  timeout: 5000,
});
axiosRetry(reqUtrace, {
  retries: 5,
  // Повторять при любых сетевых ошибках (включая ERR_NETWORK)
  retryCondition: error => {
    return (
      axiosRetry.isNetworkError(error) ||
      axiosRetry.isRetryableError(error) ||
      error.code === 'ERR_NETWORK' ||
      error.code === 'ECONNABORTED'
    );
  },
  retryDelay: () => {
    return 300;
  },
  // Важно: обрабатываем мгновенные сетевые ошибки
  shouldResetTimeout: true,
});
reqUtrace.interceptors.request.use(async config => {
  const deviceId = await DeviceInfo.getAndroidId();
  if (deviceId) {
    config.headers['dmc-client-type'] = 'TSD';
    config.headers['dmc-client-id'] = deviceId;
  }
  if (!config.__retryCount) {
    state.serverPing(true);
  }
  console.log(
    `Запрос по api - ${config.baseURL}${config.url}.`,
    config.data ? `Переданные данные ${JSON.stringify(config.data)}` : '',
  );

  return config;
});
reqUtrace.interceptors.response.use(
  config => {
    state.setServerStatus(config.status);
    state.serverPing(false);
    state.setPingIndicator(true);
    if (config.status === 200) {
      state.setErrorPing(false);
      if (async_state.debug_mode) {
        writeResponse(config.data);
      }
    }

    return config;
  },
  async e => {
    writeErrorResponse(e.response);
    state.serverPing(false);
    if (axios.isAxiosError(e)) {
      if (e.code === 'ERR_NETWORK') {
        state.setPingIndicator(false);
        state.setErrorPing(true);
        state.setServerStatus(0);
      }
    }
    return Promise.reject(e);
  },
);
