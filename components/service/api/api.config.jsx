import axios from 'axios';
import async_state from '../state/async_state';
import state from '../state/state';
import audio_state from '../state/audio_state';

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
    if (axios.isAxiosError(e)) {
      const err = e.toJSON();
      if (err.status === 404) {
        return;
      }
      if (e.code === 'ERR_NETWORK') {
        audio_state.soundNoConnection();
        state.setServerStatus(0);
        return state.visibleMessageServer(
          true,
          'Ошибка! Подключение к серверу отсутвует!',
        );
      }
    }
  },
);

export const reqAggr = axios.create({
  baseURL: async_state.url,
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
    state.serverPing(false);
    if (axios.isAxiosError(e)) {
      const err = e.toJSON();
      if (err.status === 404) {
        return;
      }
      if (e.code === 'ERR_NETWORK') {
        audio_state.soundNoConnection();
        state.setServerStatus(0);
        return state.visibleMessageServer(
          true,
          'Ошибка! Подключение к серверу отсутвует!',
        );
      }
    }
  },
);
