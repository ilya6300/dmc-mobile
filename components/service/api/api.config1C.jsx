import axios from 'axios';
import async_state from '../state/async_state';
import state from '../state/state';
// import { deviceId } from './api.config';
import axiosRetry from 'axios-retry';

// старое

// export const req1C = axios.create({
//   baseURL: `http://${async_state._1с_url}:${async_state._1с_port}/${async_state._1с_name_bd}/hs/mobile/v1/`,
//   timeout: 5000,
//   headers: {
//     Authorization: `Basic ${window.btoa(
//       `${async_state._1с_login}:${async_state._1с_password}`,
//     )}`,
//   },
// });

// req1C.interceptors.request.use(async config => {
//   return config;
// });

// req1C.interceptors.response.use(
//   response => {
//     return response;
//   },
//   async error => {
//     if (axios.isAxiosError(error)) {
//       if (error.code === 'ERR_NETWORK') {
//         state.visibleMessageServer(
//           false,
//           `Ошибка соединения с БД 1С, проверьте настройки подключения в настройках приложения`,
//         );
//         console.error('req1C ERR_NETWORK', error);
//       } else if (error.response) {
//         const {status, data} = error.response;

//         // Пытаемся получить сообщение об ошибке разными способами
//         let errorMessage = 'Ошибка сервера';

//         if (typeof data === 'string') {
//           // Если ответ в виде строки, пытаемся распарсить как JSON
//           try {
//             const parsedData = JSON.parse(data);
//             errorMessage =
//               parsedData.message || parsedData.Message || errorMessage;
//           } catch (e) {
//             errorMessage = data; // Используем строку как есть
//           }
//         } else if (typeof data === 'object' && data !== null) {
//           // Если ответ уже объект
//           errorMessage = data.message || data.Message || errorMessage;
//         }

//         if (status === 403) {
//           const url = error.config.url;
//           if (!url.includes('DMC_Mark?doc_uid')) {
//             state.visibleMessageServer(false, `Ошибка 1С: ${errorMessage}`);
//           }
//         } else {
//           console.error('req1C Server Error:', status, errorMessage);
//         }
//       }
//     }

//     // Всегда пробрасываем ошибку дальше
//     return Promise.reject(error);
//   },
// );

// новое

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

  // state.setParameters('startTime8026', new Date());
  // state.upDateportsApi('port_8026', 'start_time', new Date());
  // console.log(
  //   `Запрос по api для получения агрегата - ${request.baseURL}${request.url}.`,
  //   request.data ? `Переданные данные ${JSON.stringify(request.data)}` : '',
  // );
  return request;
});
req1C.interceptors.response.use(
  response => {
    // state_debug.addRowDebugTime(
    //   `${response.config.method} - запрос ${response.config.url}`,
    //   Number(async_state.port) + 1,
    //   'port_8026',
    //   state.ports_api.port_8026,
    //   new Date(),
    // );
    state.setServerStatus(response.status);

    state.serverPing(false);
    if (async_state.debug_mode) {
      // writeResponse(response.data);
    }
    return response;
  },
  e => {
    // writeErrorResponse(e);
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
