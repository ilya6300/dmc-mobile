import axios from 'axios';
import async_state from '../state/async_state';
import state from '../state/state';
import audio_state from '../state/audio_state';

export const req = axios.create({
  baseURL: async_state.url,
});

req.interceptors.request.use(config => {
  if (config.url !== 'dmc_db_version') {
    state.serverPing(true);
    // console.log('< ////// req.interceptors.request', config);
  }
  return config;
});

req.interceptors.response.use(
  config => {
    console.log('< ////// req.interceptors.response', config.config.url);
    state.setServerStatus(config.status);
    state.serverPing(false);
    state.setPingIndicator(true);
    if (config.status === 200 && config.config.url === 'dmc_db_version') {
      state.setErrorPing(false);
      state.setParameters('audio_error', true);
    }
    return config;
  },
  e => {
    state.serverPing(false);
    if (axios.isAxiosError(e)) {
      const err = e.toJSON();
      if (err.status === 404) {
        console.log(err);
        return;
      }
      if (e.code === 'ERR_NETWORK') {
        state.setPingIndicator(false);
        console.log('err_network');
        state.setErrorPing(true);
        if (state.audio_error) {
          audio_state.soundNoConnection();
          state.setParameters('audio_error', false);
        }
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
        console.log('err 404', err);
        return state.visibleMessageServer(true, 'Объект не найден в БД');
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
