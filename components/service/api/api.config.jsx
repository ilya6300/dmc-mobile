import axios from 'axios';
import async_state from '../state/async_state';
import state from '../state/state';
import audio_state from '../state/audio_state';
import DeviceInfo from 'react-native-device-info';
import axiosRetry from 'axios-retry';
import state_debug from '../state/state_debug';
import state_printing from '../state/state_printing';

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
const writeResponse = response => {
  if (response?.data) {
    console.log('Ответ от сервера', response?.data);
  } else {
    console.log('Ответ от сервера', response);
  }
};

// обработка ошибок с сервера
const writeErrorResponse = res => {
  if (axios.isCancel(res) || res?.code === 'ERR_CANCELED') {
    return;
  }
  if (res.code === 'ERR_NETWORK') {
    const errorMsg = 'Ошибка обмена с сервером.';
    console.error(errorMsg);
    return state.visibleMessageServer(false, errorMsg, 'error');
  } else {
    let errorMsg = '';
    const ignoredUrls = [
      'aggregate/unit_id?unit_id=',
      'client_licencing/licencing',
      'clients',
    ];
    console.log(
      '!res',
      res.status,
      res?.response?.data,
      res?.config,
      res?.config?.method === 'get',
      ignoredUrls.some(url => res.config.url.includes(url)),
      !res?.success,
      res?.config?.method === 'get' &&
        ignoredUrls.some(url => res.config.url.includes(url)) &&
        !res?.success,
    );
    // Метод some() проверяет, проходит ли хотя бы один элемент массива тест, заданный в функции-колбэке.
    if (
      // res?.config?.method === 'get' &&
      ignoredUrls.some(url => res.config.url.includes(url)) &&
      res.status === 404
    ) {
      return;
    }
    if (res?.config?.url.includes('crpt_code_status?code=')) {
      return console.error(
        'Не удалось получить статус в ЦРПТ кода',
        res?.config?.url.replace('crpt_code_status?code=', ''),
        '',
      );
    }

    console.error(
      'Ошибка по API-запросу - ',
      `${res?.config?.baseURL}${res?.config?.url}. Метод: ${res?.config.method}`,
    );
    // Проверяем есть ли detail c массивом объектов
    if (Array.isArray(res?.response?.data?.detail)) {
      for (const item of res.response.data.detail) {
        if (item?.msg) {
          errorMsg += item.msg + '\n';
        }
      }
    }
    // Если ничего не собрали из detail, пытаемся взять из data или message
    if (!errorMsg) {
      errorMsg =
        res?.response?.data?.data ||
        res?.response?.data?.message ||
        `${res?.message}`;
    }
    console.error(`Ошибка: ${errorMsg}`, res?.response?.data);
    return state.visibleMessageServer(false, errorMsg, 'error');
  }
};

const rejectIfServerNotConfigured = config => {
  if (!async_state.valid_server) {
    return Promise.reject(new axios.CanceledError('Сервер не настроен'));
  }
  return config;
};

// export const deviceId = DeviceInfo.getAndroidId();
// Основной класс для большенства запросов по api
export const req = axios.create({
  baseURL: async_state.url,
  timeout: 26000,
});
axiosRetry(req, {
  retries: 3,
  // Повторять при любых сетевых ошибках (включая ERR_NETWORK)
  retryCondition: error => {
    if (
      error.config.url &&
      (error.config.url.includes('print_templates') ||
        // error.config.url.includes('dmc_db_version') ||
        error.config.url.includes('utrace'))
    ) {
      return false; // Сразу выходим, никаких повторов для этого URL
    }
    return (
      axiosRetry.isNetworkError(error) ||
      axiosRetry.isRetryableError(error) ||
      error.code === 'ERR_NETWORK' ||
      error.code === 'ECONNABORTED'
    );
  },

  // Увеличиваем паузу с каждой попыткой: 1с, 2с, 3с...
  retryDelay: retryCount => {
    console.log(`Повторная попытка связи с сервером ${retryCount}...`);
    return retryCount * 1000;
  },
  // Важно: обрабатываем мгновенные сетевые ошибки
  shouldResetTimeout: true,
});
req.interceptors.request.use(async request => {
  const blocked = rejectIfServerNotConfigured(request);
  if (blocked !== request) {
    return blocked;
  }

  if (state.device_id) {
    request.headers['dmc-client-type'] = 'TSD';
    request.headers['dmc-client-id'] = state.device_id;
  }
  // 1. Проверяем, не является ли это ПОВТОРНЫМ запросом внутри axios-retry
  // axios-retry хранит состояние в request['axios-retry']
  const retryConfig = request['axios-retry'] || {};
  const isRetry = retryConfig.retryCount < retryConfig.retries;

  // 2. Увеличиваем счетчик ТОЛЬКО при первом запуске
  if (!isRetry) {
    // Сохраняем флаг в самом объекте запроса, что МЫ увеличили счетчик
    // Это гарантирует, что мы уменьшим его ровно один раз для ЭТОГО запроса
    request._incremented = true;
    state.serverPing(true);
  }
  if (
    // request.url !== 'dmc_db_version' &&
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
    // Уменьшаем счетчик, только если этот запрос его увеличивал
    if (response.config._incremented) {
      state.serverPing(false);
    }
    if (response.status === 200) {
      state.setErrorPing(false);
    }
    if (
      async_state.debug_mode &&
      // response.config.url !== 'dmc_db_version' &&
      response.config.url !== 'print_templates/?size=300'
    ) {
      writeResponse(response.data);
    }
    if (response.config.url !== 'print_templates/?size=300') {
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
    const config = e.config || {}; // Защита от пустого объекта

    // Уменьшаем счетчик, только если этот конкретный упавший запрос его увеличивал
    // и если это ОКОНЧАТЕЛЬНАЯ ошибка (ретраев больше не будет)
    if (config._incremented) {
      state.serverPing(false);
    }

    if (e.code === 'ERR_NETWORK') {
      state_debug.addRowDebugTime(
        `${config.method} - запрос ${config.url}`,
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

// Класс для запросов без /api/v2/ в URL
export const reqWithoutV2 = axios.create({
  baseURL: async_state.url_without_v2,
  timeout: 5000,
});
axiosRetry(reqWithoutV2, {
  retries: 3,
  retryCondition: error => {
    return (
      axiosRetry.isNetworkError(error) ||
      axiosRetry.isRetryableError(error) ||
      error.code === 'ERR_NETWORK' ||
      error.code === 'ECONNABORTED'
    );
  },
  retryDelay: retryCount => {
    console.log(`Повторная попытка связи с сервером ${retryCount}...`);
    return retryCount * 1000;
  },
  shouldResetTimeout: true,
});
reqWithoutV2.interceptors.request.use(async request => {
  const blocked = rejectIfServerNotConfigured(request);
  if (blocked !== request) {
    return blocked;
  }
  if (state.device_id) {
    request.headers['dmc-client-type'] = 'TSD';
    request.headers['dmc-client-id'] = state.device_id;
  }
  const retryConfig = request['axios-retry'] || {};
  const isRetry = retryConfig.retryCount < retryConfig.retries;

  if (!isRetry) {
    request._incremented = true;
    state.serverPing(true);
  }
  // state.upDateportsApi('info', 'start_time', new Date());
  console.log(
    `Запрос по api - ${request.baseURL}${request.url}. Метод - ${request.method}`,
    request.data ? `Переданные данные ${JSON.stringify(request.data)}` : '',
  );

  return request;
});
reqWithoutV2.interceptors.response.use(
  response => {
    state.setServerStatus(response.status);
    if (response.config._incremented) {
      state.serverPing(false);
    }
    if (response.status === 200) {
      state.setErrorPing(false);
    }
    if (async_state.debug_mode) {
      writeResponse(response.data);
    }

    return response;
  },
  async e => {
    writeErrorResponse(e);
    const config = e.config || {};

    if (config._incremented) {
      state.serverPing(false);
    }
    return Promise.reject(e);
  },
);

// Запрос на получение кода агрегата api 8026
export const reqAggr = axios.create({
  baseURL: async_state.url_aggr,
  timeout: 5000,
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
    return 600;
  },
  // Важно: обрабатываем мгновенные сетевые ошибки
  shouldResetTimeout: true,
});
reqAggr.interceptors.request.use(request => {
  const blocked = rejectIfServerNotConfigured(request);
  if (blocked !== request) {
    return blocked;
  }
  if (state.device_id) {
    request.headers['dmc-client-type'] = 'TSD';
    request.headers['dmc-client-id'] = state.device_id;
  }
  const isRetry =
    request['__retryCount'] !== undefined && request['__retryCount'] > 0;
  if (!isRetry) {
    state.serverPing(true);
  }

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
      const config = e.config || {}; // Защита от пустого объекта
      if (e.code === 'ERR_NETWORK') {
        // state.setPingIndicator(false, Number(async_state.port) + 1);
        state_debug.addRowDebugTime(
          `${config.method} - запрос ${config.url}`,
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
    return 600;
  },
  // Важно: обрабатываем мгновенные сетевые ошибки
  shouldResetTimeout: true,
});
reqPrinter.interceptors.request.use(async request => {
  const blocked = rejectIfServerNotConfigured(request);
  if (blocked !== request) {
    return blocked;
  }
  const isRetry =
    request['__retryCount'] !== undefined && request['__retryCount'] > 0;
  if (!isRetry) {
    state.serverPing(true);
  }

  // Динамический timeout: для update-запросов даём больше времени
  request.timeout = state_printing.template_is_update ? 30000 : 3000;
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
      const config = e.config || {}; // Защита от пустого объекта
      if (e.code === 'ERR_NETWORK') {
        state_debug.addRowDebugTime(
          `${config.method}-запрос ${config.url}`,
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
