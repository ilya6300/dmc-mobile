import axios from 'axios';
import async_state from '../state/async_state';
import state from '../state/state';

export const req1C = axios.create({
  baseURL: `http://${async_state._1с_url}:${async_state._1с_port}/${async_state._1с_name_bd}/hs/`,
  timeout: 5000,
  headers: {
    Authorization: `Basic ${window.btoa(
      `${async_state._1с_login}:${async_state._1с_password}`,
    )}`,
  },
});

// axiosRetry(req1C, {
//   retries: 3,
//   // Повторять при любых сетевых ошибках (включая ERR_NETWORK)
//   retryCondition: error => {
//     return (
//       axiosRetry.isNetworkError(error) ||
//       axiosRetry.isRetryableError(error) ||
//       error.code === 'ERR_NETWORK' ||
//       error.code === 'ECONNABORTED'
//     );
//   },
//   retryDelay: (retryCount, error) => {
//     if (retryCount === 1) {
//       state.serverPing(true);
//     }
//     return 300;
//   },
//   // Важно: обрабатываем мгновенные сетевые ошибки
//   shouldResetTimeout: true,
// });

req1C.interceptors.request.use(async config => {
  //   const deviceId = await DeviceInfo.getAndroidId();
  return config;
});

req1C.interceptors.response.use(
  config => {
    return config;
  },
  async e => {
    if (axios.isAxiosError(e)) {
      if (e.code === 'ERR_NETWORK') {
        state.visibleMessageServer(
          false,
          `Ошибка соединения с БД 1С, проверьте настройки подключения в настрйоках приложения`,
        );
        console.error(
          'req1C ERR_NETWORK',
          e,
          `http://${async_state._1с_url}:${async_state._1с_port}/${async_state._1с_name_bd}/hs/`,
        );
      }
      console.error('req1C', e);
    }
    // return Promise.reject(e);
  },
);
