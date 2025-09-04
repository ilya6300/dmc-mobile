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
  response => {
    return response;
  },
  async error => {
    if (axios.isAxiosError(error)) {
      if (error.code === 'ERR_NETWORK') {
        state.visibleMessageServer(
          false,
          `Ошибка соединения с БД 1С, проверьте настройки подключения в настройках приложения`,
        );
        console.error('req1C ERR_NETWORK', error);
      } else if (error.response) {
        const {status, data} = error.response;

        // Пытаемся получить сообщение об ошибке разными способами
        let errorMessage = 'Ошибка сервера';

        if (typeof data === 'string') {
          // Если ответ в виде строки, пытаемся распарсить как JSON
          try {
            const parsedData = JSON.parse(data);
            errorMessage =
              parsedData.message || parsedData.Message || errorMessage;
          } catch (e) {
            errorMessage = data; // Используем строку как есть
          }
        } else if (typeof data === 'object' && data !== null) {
          // Если ответ уже объект
          errorMessage = data.message || data.Message || errorMessage;
        }

        if (status === 403) {
          const url = error.config.url;
          if (!url.includes('DMC_Mark?doc_uid')) {
            state.visibleMessageServer(false, `Ошибка 1С: ${errorMessage}`);
          }
        } else {
          console.error('req1C Server Error:', status, errorMessage);
        }
      }
    }

    // Всегда пробрасываем ошибку дальше
    return Promise.reject(error);
  },
);
