import AsyncStorage from '@react-native-async-storage/async-storage';
import {req, reqAggr} from '../api/api.config';
import {Appearance} from 'react-native';
import {makeAutoObservable} from 'mobx';
import state_debug from './state_debug';

class asyncState {
  constructor() {
    makeAutoObservable(this);
  }

  getStoreDataStart = async (name, value) => {
    try {
      console.log(
        'getStoreDataStart 1',
        name,
        value,
        typeof value,
        await AsyncStorage.getItem(name),
      );
      if ((await AsyncStorage.getItem(name)) === null) {
        await AsyncStorage.setItem(name, String(value));
        return (this[`${name}`] = value);
      } else if ((await AsyncStorage.getItem(name)) === 'true') {
        this[`${name}`] = true;
      } else if ((await AsyncStorage.getItem(name)) === 'false') {
        this[`${name}`] = false;
      } else {
        this[`${name}`] = await AsyncStorage.getItem(name);
      }
    } catch (e) {
      console.error(e);
    }
  };

  getStoreTheme = async theme => {
    const colortheme = Appearance.getColorScheme();
    const getthemeDevice = async () => {
      if (colortheme === 'light') {
        this.getStoreData('black_theme', false);
        this.black_theme = false;
      } else {
        this.getStoreData('black_theme', true);
        this.black_theme = true;
      }
    };
    try {
      if (
        (await AsyncStorage.getItem('mode_theme')) === null ||
        theme === 'system'
      ) {
        await AsyncStorage.setItem('mode_theme', 'system');
        await getthemeDevice();
        return (this.mode_theme = 'system');
      }
      if (theme === 'light') {
        await AsyncStorage.setItem('mode_theme', 'light');
        this.getStoreData('black_theme', false);
        return (this.mode_theme = 'system');
      }
      if (theme === 'dark') {
        await AsyncStorage.setItem('mode_theme', 'dark');
        this.getStoreData('black_theme', true);
        return (this.mode_theme = 'system');
      }
    } catch (e) {
      console.error(e);
    }
  };

  getStoreData = async (name, value) => {
    this[`${name}`] = value;
    await AsyncStorage.setItem(name, String(value));
    await this.setUrlServer();
    await this.setUrlAggregation();
  };

  setUrlServer = async () => {
    this.url = `http://${this.server}:${this.port}/api/v2/`;
    req.defaults.baseURL = this.url;
  };

  setUrlAggregation = async () => {
    this.url_aggr = `http://${this.server}:${Number(this.port) + 1}/api/v2/`;
    // this.url_aggr = `http://${this.server}:${this.port_print_station}/api/v2/`;
    reqAggr.defaults.baseURL = this.url_aggr;
  };

  url = '';
  url_aggr = '';
  _loaded = false;
  server = '10.76.10.102';
  port = '8025';
  port_print_station = '8033';
  printer_reprinting = JSON.stringify({name: null});
  printer_free = false; // Если false то в момент сбора арегета принетр будет использован с линии, если true то выбор
  scan_camera = this.getStoreDataStart('scan_camera', false);
  auto_camera = false;
  auto_task_complite = true;
  control_print_aggregation = true;
  control_print_sets = true;
  black_theme = null;
  mode_theme = null;
  mode_scan_unit = true; // Изменение агрегата. true - отсканировать
  // один код, чтобы её изъять. false - отсканировать список код и изъять остальные
  aggr_60_80 = false; // Разрешить агрегаты 60 и 80 статуса
  check_modal_speed_aggr = true; // Модальное окно подтверждения действий, при быстром изменении агрегации
  // Логирование
  dubug_mode = false; // Режим логирвоания
  check_structure_dm = true; // проверять структуру штучного кода
  _1с = false; // Работа с 1С
  _1с_login = '';
  _1с_password = '';
  _1с_url = '';
  _1с_port = '';
  _1с_name_bd = '';

  checkSettings = async () => {
    try {
      null;
      await this.getStoreDataStart('server', '10.76.10.102');
      await this.getStoreDataStart('port', '8025');
      await this.getStoreDataStart('port_print_station', '8033');
      await this.getStoreDataStart(
        'printer_reprinting',
        JSON.stringify({name: null}),
      );
      await this.getStoreDataStart('tsd', 'Имя ТСД');
      await this.getStoreDataStart('scan_camera', false);
      await this.getStoreDataStart('auto_camera', false);
      await this.getStoreDataStart('auto_task_complite', false);
      await this.getStoreDataStart('control_print_aggregation', true);
      await this.getStoreDataStart('control_print_sets', true);
      await this.getStoreDataStart('mode_scan_unit', true);
      await this.getStoreDataStart('black_theme', false);
      await this.getStoreDataStart('printer_free', false);
      await this.getStoreDataStart('check_modal_speed_aggr', true);
      await this.getStoreDataStart('dubug_mode', false);
      await this.getStoreDataStart('aggr_60_80', false);
      await this.getStoreDataStart('check_structure_dm', true);
      await this.getStoreDataStart('_1с', false);
      await this.getStoreDataStart('_1с_login', '');
      await this.getStoreDataStart('_1с_password', '');
      await this.getStoreDataStart('_1с_url', '');
      await this.getStoreDataStart('_1с_port', '80');
      await this.getStoreDataStart('_1с_name_bd', 'ut11');
      await this.setUrlServer();
      await this.setUrlAggregation();
      await this.getStoreTheme();
      // await state_debug.getStoreLogs('list_debug');
    } catch (e) {
      console.error(e);
    } finally {
      this._loaded = true;
    }
  };
}
export default new asyncState();
