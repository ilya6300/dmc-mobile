import axios from 'axios';
import async_state from '../state/async_state';
import state from '../state/state';

export const req = axios.create({
  baseURL: async_state.url,
});

req.interceptors.request.use(config => {
  state.serverPing(true);
  return config;
});

req.interceptors.response.use(
  config => {
    state.setServerStatus(config.status);
    state.serverPing(false);
    return config;
  },
  e => {
    state.serverPing(false);
    if (e.code === 'ERR_NETWORK') {
      state.setServerStatus(0);
      return state.visibleMessageServer(
        true,
        'Ошибка! Подключение к серверу отсутвует!',
      );
    }
  },
);
