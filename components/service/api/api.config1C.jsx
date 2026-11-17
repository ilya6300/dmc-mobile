import axios from 'axios';
import async_state from '../state/async_state';
import state from '../state/state';
import axiosRetry from 'axios-retry';

// обработка успешных ответов с сервера
const writeResponse = response => {
  const url = response?.config?.url ?? 'неизвестный endpoint';
  if (response?.data) {
    console.log(`Ответ от сервера 1С (${url})`, response);
  } else {
    console.log(`Ответ от сервера 1С (${url})`, response);
  }
};

// обработка ошибок с сервера
const writeErrorResponse = res => {
  if (res.code === 'ERR_NETWORK') {
    state.visibleMessageServer(true, 'Ошибка обмена с сервером 1С', 'error');
    console.error('Ошибка обмена с сервером 1С');
  } else {
    if (res?.config?.url.includes('doc?doc_uid'))
      state.visibleMessageServer(
        false,
        `Не удалось получать данные из модуля 1С. Ошибка по API-запросу -  ${res?.config?.baseURL}${res?.config?.url}. Метод: ${res?.config.method}`,
        'error',
      );
    console.error(
      'Ошибка по API-запросу - ',
      `${res?.config?.baseURL}${res?.config?.url}. Метод: ${res?.config.method}`,
    );
  }
};

export const req1C = axios.create({
  baseURL: async_state.url_1c,
  timeout: 5000,
  headers: {
    Authorization: `Basic ${window.btoa(
      `${async_state._1с_login}:${async_state._1с_password}`,
    )}`,
    'tsd-id': state.device_id,
    'Content-Type': 'application/json',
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
  console.log(request);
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
      if (e.code === 'ERR_NETWORK') {
        state.setServerStatus(0);
      }
    }

    return Promise.reject(e);
  },
);
