import axios from 'axios';
import async_state from '../state/async_state';
import state from '../state/state';
// import { deviceId } from './api.config';
import axiosRetry from 'axios-retry';

const writeResponse = response => {
  if (response?.data) {
    console.log('Ответ от сервера', response?.data);
  } else {
    console.log('Ответ от сервера', response);
  }
};

// обработка ошибок с сервера
const writeErrorResponse = res => {
  if (res.code === 'ERR_NETWORK') {
    console.error('Ошибка обмена с сервером.');
  } else {
    console.error(
      'Ошибка по API-запросу - ',
      `${res?.config?.baseURL}${res?.config?.url}. Метод: ${res?.config.method}`,
    );
  }
};

export const req1C = axios.create({
  baseURL: `http://${async_state._1с_url}:${async_state._1с_port}/${async_state._1с_name_bd}/hs/mobile/v1/`,
  timeout: 5000,
  headers: {
    Authorization: `Basic ${window.btoa(
      `${async_state._1с_login}:${async_state._1с_password}`,
    )}`,
  },
});
axiosRetry(req1C, {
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
    return 600;
  },
  // Важно: обрабатываем мгновенные сетевые ошибки
  shouldResetTimeout: true,
});
req1C.interceptors.request.use(request => {
  const isRetry =
    request['__retryCount'] !== undefined && request['__retryCount'] > 0;
  if (!isRetry) {
    state.serverPing(true);
  }
  return request;
});
req1C.interceptors.response.use(
  response => {
    state.setServerStatus(response.status);

    state.serverPing(false);
    if (async_state.debug_mode) {
      writeResponse(response.data);
    }
    return response;
  },
  e => {
    writeErrorResponse(e);
    state.serverPing(false);
    if (axios.isAxiosError(e)) {
      // const config = e.config || {}; // Защита от пустого объекта
      if (e.code === 'ERR_NETWORK') {
        // state_debug.addRowDebugTime(
        //   `${config.method} - запрос ${config.url}`,
        //   Number(async_state.port) + 1,
        //   'port_8026',
        //   false,
        // );
        // audio_state.soundNoConnection();
        state.setServerStatus(0);
      }
    }

    return Promise.reject(e);
  },
);
