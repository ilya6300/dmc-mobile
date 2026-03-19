import axios from 'axios';
import async_state from '../state/async_state';
import state from '../state/state';
import audio_state from '../state/audio_state';
import DeviceInfo from 'react-native-device-info';
import axiosRetry from 'axios-retry';
import state_debug from '../state/state_debug';

// Тип ошибки
// {
//   "message": "Network Error",
//   "name": "AxiosError",
//   "config": {
//     "transitional": {
//       "silentJSONParsing": true,
//       "forcedJSONParsing": true,
//       "clarifyTimeoutError": false
//     },
//     "adapter": ["xhr", "http", "fetch"],
//     "transformRequest": [null],
//     "transformResponse": [null],
//     "timeout": 5000,
//     "xsrfCookieName": "XSRF-TOKEN",
//     "xsrfHeaderName": "X-XSRF-TOKEN",
//     "maxContentLength": -1,
//     "maxBodyLength": -1,
//     "env": {},
//     "headers": {
//       "Accept": "application/json, text/plain, */*",
//       "dmc-client-type": "TSD",
//       "dmc-client-id": "9e0594d1ffb15c36"
//     },
//     "baseURL": "http://10.76.10.145:8025/api/v2/",
//     "url": "dm/dm?dm_id=00074185296300988235",
//     "allowAbsoluteUrls": true,
//     "method": "get",
//     "axios-retry": {
//       "retries": 5,
//       "shouldResetTimeout": true,
//       "validateResponse": null,
//       "retryCount": 5,
//       "lastRequestTime": 1771579523226
//     }
//   },
//   "code": "ERR_NETWORK"
// }

// обработка успешных ответов с сервера
const writeResponse = (res, response) => {
  console.log('!response', response);
  if (res?.data) {
    console.log(res?.data);
  } else {
    console.log(res);
  }
};

// обработка ошибок с сервера
const writeErrorResponse = res => {
  console.log('!res error', res);
  if (typeof res.code === 'ERR_NETWORK') {
    console.error('Ошибка обмена с сервером.');
  } else {
    console.error(
      'Ошибка по API-запросу - ',
      `${res?.config?.baseURL}${res?.config?.url}. Метод: ${res?.config.method}`,
    );
  }
};

const deviceId = DeviceInfo.getAndroidId();
// Основной класс для большенства запросов по api
export const req = axios.create({
  baseURL: async_state.url,
  timeout: 3000,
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
  retryDelay: () => {
    return 3200;
  },
  // Важно: обрабатываем мгновенные сетевые ошибки
  shouldResetTimeout: true,
});
req.interceptors.request.use(async request => {
  if (deviceId) {
    request.headers['dmc-client-type'] = 'TSD';
    request.headers['dmc-client-id'] = deviceId;
  }
  if (!request.__retryCount && request.url !== 'dmc_db_version') {
    state.serverPing(true);
  }
  if (
    request.url !== 'dmc_db_version' &&
    request.url !== 'print_templates/?size=300'
  ) {
    state.upDateportsApi('port_8025', 'start_time', new Date());
    console.log(
      `Запрос по api - ${request.baseURL}${request.url}. Метод - ${request.method}`,
      request.data ? `Переданные данные ${JSON.stringify(request.data)}` : '',
    );
  }

  return request;
});
req.interceptors.response.use(
  response => {
    state.setServerStatus(response.status);
    state.serverPing(false);
    if (response.status === 200) {
      state.setErrorPing(false);
    }
    if (
      async_state.debug_mode &&
      response.config.url !== 'dmc_db_version' &&
      response.config.url !== 'print_templates/?size=300'
    ) {
      writeResponse(response.data);
    }
    if (
      response.config.url !== 'dmc_db_version' &&
      response.config.url !== 'print_templates/?size=300'
    ) {
      const endTime = new Date();
      state_debug.addRowDebugTime(
        `${response.config.method} - запрос ${response.config.url}`,
        async_state.port,
        'port_8025',
        state.ports_api.port_8025,
        endTime,
      );
    }
    return response;
  },
  async e => {
    writeErrorResponse(e);
    state.serverPing(false);
    if (e.code === 'ERR_NETWORK') {
      // state.setPingIndicator(false, async_state.port);
      state_debug.addRowDebugTime(
        `${e.method} - запрос ${e.baseURL}${e.url}`,
        async_state.port,
        'port_8025',
        false,
        false,
      );
      state.setErrorPing(true);
      state.setServerStatus(0);
    }
    return Promise.reject(e);
  },
);

// Запрос на получение кода агрегата api 8026
export const reqAggr = axios.create({
  baseURL: async_state.url_aggr,
  timeout: 3000,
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
    return 3200;
  },
  // Важно: обрабатываем мгновенные сетевые ошибки
  shouldResetTimeout: true,
});
reqAggr.interceptors.request.use(request => {
  if (deviceId) {
    request.headers['dmc-client-type'] = 'TSD';
    request.headers['dmc-client-id'] = deviceId;
  }
  state.serverPing(true);
  // state.setParameters('startTime8026', new Date());
  state.upDateportsApi('port_8026', 'start_time', new Date());
  console.log(
    `Запрос по api для получения агрегата - ${request.baseURL}${request.url}.`,
    request.data ? `Переданные данные ${JSON.stringify(request.data)}` : '',
  );
  return request;
});
reqAggr.interceptors.response.use(
  response => {
    state_debug.addRowDebugTime(
      `${response.config.method} - запрос ${response.config.url}`,
      Number(async_state.port) + 1,
      'port_8026',
      state.ports_api.port_8026,
      new Date(),
    );
    state.setServerStatus(response.status);
    // state.setPingIndicator(true, Number(async_state.port) + 1);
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
        // state.setPingIndicator(false, Number(async_state.port) + 1);
        state_debug.addRowDebugTime(
          `${e.method} - запрос ${e.baseURL}${e.url}`,
          Number(async_state.port) + 1,
          'port_8026',
          false,
        );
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
    return 3200;
  },
  // Важно: обрабатываем мгновенные сетевые ошибки
  shouldResetTimeout: true,
});
reqPrinter.interceptors.request.use(async request => {
  state.serverPing(true);
  console.log(
    `Запрос по api - ${request.baseURL}${request.url}. Метод - ${request.method}`,
    request.data ? `Переданные данные ${JSON.stringify(request.data)}` : '',
  );
  state.upDateportsApi('port_8033', 'start_time', new Date());
  return request;
});
reqPrinter.interceptors.response.use(
  response => {
    state_debug.addRowDebugTime(
      `${response.config.method} - запрос ${response.config.url}`,
      async_state.port_print_station,
      'port_8033',
      state.ports_api.port_8033,
      new Date(),
    );

    state.setServerStatus(response.status);
    state.serverPing(false);
    // state.setPingIndicator(true, async_state.port_print_station);
    state.setErrorPing(false);

    if (async_state.debug_mode) {
      writeResponse(response.data, response);
    }
    return response;
  },
  async e => {
    writeErrorResponse(e);
    state.serverPing(false);
    if (axios.isAxiosError(e)) {
      if (e.code === 'ERR_NETWORK') {
        state_debug.addRowDebugTime(
          `${e.response.config.method}-запрос ${e.response.config.url}`,
          async_state.port_print_station,
          'port_8033',
          false,
        );
        // state.setPingIndicator(false, async_state.port_print_station);
        state.setErrorPing(true);
        state.setServerStatus(0);
      }
    }
    return Promise.reject(e);
  },
);

// Ютрейс
// Основной класс для большенства запросов по api
// export const reqUtrace = axios.create({
//   // baseURL: async_state.url,
//   baseURL: 'http://10.76.10.145:8025/api/v2/',

//   timeout: 5000,
// });
// axiosRetry(reqUtrace, {
//   retries: 5,
//   // Повторять при любых сетевых ошибках (включая ERR_NETWORK)
//   retryCondition: error => {
//     return (
//       axiosRetry.isNetworkError(error) ||
//       axiosRetry.isRetryableError(error) ||
//       error.code === 'ERR_NETWORK' ||
//       error.code === 'ECONNABORTED'
//     );
//   },
//   retryDelay: () => {
//     return 300;
//   },
//   // Важно: обрабатываем мгновенные сетевые ошибки
//   shouldResetTimeout: true,
// });
// reqUtrace.interceptors.request.use(async config => {
//   const deviceId = await DeviceInfo.getAndroidId();
//   if (deviceId) {
//     config.headers['dmc-client-type'] = 'TSD';
//     config.headers['dmc-client-id'] = deviceId;
//   }
//   if (!config.__retryCount) {
//     state.serverPing(true);
//   }
//   console.log(
//     `Запрос по api - ${config.baseURL}${config.url}.`,
//     config.data ? `Переданные данные ${JSON.stringify(config.data)}` : '',
//   );

//   return config;
// });
// reqUtrace.interceptors.response.use(
//   config => {
//     state.setServerStatus(config.status);
//     state.serverPing(false);
//     state.setPingIndicator(true);
//     if (config.status === 200) {
//       state.setErrorPing(false);
//       if (async_state.debug_mode) {
//         writeResponse(config.data);
//       }
//     }

//     return config;
//   },
//   async e => {
//     writeErrorResponse(e.response);
//     state.serverPing(false);
//     if (axios.isAxiosError(e)) {
//       if (e.code === 'ERR_NETWORK') {
//         state.setPingIndicator(false);
//         state.setErrorPing(true);
//         state.setServerStatus(0);
//       }
//     }
//     return Promise.reject(e);
//   },
// );
