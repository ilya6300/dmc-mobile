import AsyncStorage from '@react-native-async-storage/async-storage';
import { req, reqAggr, reqPrinter } from '../api/api.config';
import { Appearance } from 'react-native';
import { makeAutoObservable, runInAction } from 'mobx';
import state_debug from './state_debug';
import state_template from './state_template';

class asyncState {
  constructor() {
    makeAutoObservable(this);
  }

  getStoreDataStart = async (name, value) => {
    try {
      console.log(
        'Инициализация настроек:',
        name,
        await AsyncStorage.getItem(name),
      );
      if ((await AsyncStorage.getItem(name)) === null) {
        await AsyncStorage.setItem(name, String(value));
        runInAction(() => {
          this[`${name}`] = value;
        });
      } else if ((await AsyncStorage.getItem(name)) === 'true') {
        runInAction(() => {
          this[`${name}`] = true;
        });
      } else if ((await AsyncStorage.getItem(name)) === 'false') {
        runInAction(() => {
          this[`${name}`] = false;
        });
      } else {
        runInAction(async () => {
          this[`${name}`] = await AsyncStorage.getItem(name);
        });
      }
    } catch (e) {
      console.error(e);
    }
  };

  getStoreTheme = async theme => {
    const colortheme = Appearance.getColorScheme();
    const getthemeDevice = async () => {
      runInAction(() => {
        if (colortheme === 'light') {
          this.getStoreData('black_theme', false);
          this.black_theme = false;
        } else {
          this.getStoreData('black_theme', true);
          this.black_theme = true;
        }
      });
    };
    try {
      if (
        (await AsyncStorage.getItem('mode_theme')) === null ||
        theme === 'system'
      ) {
        await AsyncStorage.setItem('mode_theme', 'system');
        await getthemeDevice();
        this.mode_theme = 'system';
      }
      if (theme === 'light') {
        await AsyncStorage.setItem('mode_theme', 'light');
        this.getStoreData('black_theme', false);
        this.mode_theme = 'system';
      }
      if (theme === 'dark') {
        await AsyncStorage.setItem('mode_theme', 'dark');
        this.getStoreData('black_theme', true);
        this.mode_theme = 'system';
      }
    } catch (e) {
      console.error(e);
    }
  };

  getStoreData = async (name, value) => {
    this[`${name}`] = value;
    console.log(`Изменение настроек ${name} на ${value}`);

    await AsyncStorage.setItem(name, String(value));
    if (name === 'aggr_tipografiya' && value === true) {
      console.log(222, typeof name, name, typeof value, value);

      await AsyncStorage.setItem('control_print_aggregation', 'true');
      this.control_print_aggregation = true;
    }
    if (name === 'control_print_aggregation' && value === false) {
      await AsyncStorage.setItem('aggr_tipografiya', 'false');
      this.aggr_tipografiya = false;
    }
    await this.setUrlServer();
    await this.setUrlAggregation();
    await this.setUrlPrinter();
  };

  setUrlServer = async () => {
    this.url = `http://${this.server}:${this.port}/api/v2/`;
    req.defaults.baseURL = this.url;
  };

  setUrlAggregation = async () => {
    this.url_aggr = `http://${this.server}:${Number(this.port) + 1}/api/v2/`;
    reqAggr.defaults.baseURL = this.url_aggr;
  };

  setUrlPrinter = async () => {
    this.url_printer = `http://${this.server}:${this.port_print_station}/api/v1/`;
    // this.url_aggr = `http://${this.server}:${this.port_print_station}/api/v2/`;
    reqPrinter.defaults.baseURL = this.url_printer;
  };

  url = '';
  url_aggr = '';
  url_printer = '';
  _loaded = false;
  server = '10.76.10.102';
  port = '8025';
  port_print_station = '8033';
  printer_reprinting = JSON.stringify({ name: null });
  template_reprinting = JSON.stringify({ name: null });
  printer_free = false; // Если false то в момент сбора арегета принетр будет использован с линии, если true то выбор
  template_free = false; // Если false то в момент сбора арегета шаблон будет использован с линии, если true то выбор из списка
  scan_camera = this.getStoreDataStart('scan_camera', false); // Сканировать через камеру, а не через бродкаст
  auto_camera = false; // Автоматическое считываниечерез камеру
  auto_task_complite = true; // Автоматически завершать задание
  control_print_aggregation = true; // Контролировать печать агрегатов
  control_print_sets = true; // Контролировать печать наборов
  black_theme = null; // Тёмная тема
  mode_theme = null;
  mode_scan_unit = true; // Изменение агрегата. true - отсканировать
  // один код, чтобы её изъять. false - отсканировать список код и изъять остальные
  mode_scan_to_print_status = false; // Разрешает или запрещает верифицировать задание, если статус задания готов к печати, идёт печать
  aggr_60_80 = false; // Разрешить агрегаты 60 и 80 статуса
  aggr_tipografiya = false; // Разрешить агрегаты 60 и 80 статуса
  check_modal_speed_aggr = true; // Модальное окно подтверждения действий, при быстром изменении агрегации
  dubug_mode = false; // Логирование
  check_structure_dm = true; // Показывать результат сканирования структуры марки в "Информации по коду"
  allow_sleep = false; // Разрешить уходить приложению в сон
  big_font_my_text = false; // Увеличить шрифт компонента MyText
  // Логирование
  dubug_mode = false; // Режим логирвоания
  check_structure_dm = true; // проверять структуру штучного кода
  old_printer = ''; // Язык принтера, если выбран тип олд принтер ezpl или tspl
  package_weight_controll = false; // Флаг включающий видимость package_weight
  package_weight = 0; // Переменная для переменных печати brutto_weight_g и brutto_weight_kg.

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
        JSON.stringify({ name: null }),
      );
      await this.getStoreDataStart(
        'template_reprinting',
        JSON.stringify({ name: null }),
      );
      await this.getStoreDataStart('tsd', 'Имя ТСД');
      await this.getStoreDataStart('scan_camera', false);
      await this.getStoreDataStart('auto_camera', false);
      await this.getStoreDataStart('auto_task_complite', false);
      await this.getStoreDataStart('control_print_aggregation', true);
      await this.getStoreDataStart('control_print_sets', true);
      await this.getStoreDataStart('mode_scan_unit', true);
      await this.getStoreDataStart('mode_scan_to_print_status', false);
      await this.getStoreDataStart('black_theme', false);
      await this.getStoreDataStart('printer_free', false);
      await this.getStoreDataStart('old_printer', 'ezpl');
      await this.getStoreDataStart('template_free', false);
      await this.getStoreDataStart('check_modal_speed_aggr', true);
      await this.getStoreDataStart('dubug_mode', false);
      await this.getStoreDataStart('aggr_60_80', false);
      await this.getStoreDataStart('package_weight', 0);
      await this.getStoreDataStart('package_weight_controll', false);
      await this.getStoreDataStart('aggr_tipografiya', false);
      await this.getStoreDataStart('check_structure_dm', true);
      await this.getStoreDataStart('allow_sleep', false);
      await this.getStoreDataStart('big_font_my_text', false);
      await this.getStoreDataStart('_1с', false);
      await this.getStoreDataStart('_1с_login', '');
      await this.getStoreDataStart('_1с_password', '');
      await this.getStoreDataStart('_1с_url', '');
      await this.getStoreDataStart('_1с_port', '80');
      await this.getStoreDataStart('_1с_name_bd', 'ut11');
      await this.setUrlServer();
      await this.setUrlAggregation();
      await this.setUrlPrinter();

      await this.getStoreTheme();
      // await state_debug.getStoreLogs('list_debug');
      await state_template.getListTemplates();
    } catch (e) {
      console.error(e);
    } finally {
      runInAction(() => {
        setTimeout(() => {
          console.log('Настройки подключения:');
          console.log(
            `Адрес сервера ${this.server}, порт сервера ${this.port}, порт сервера печати ${this.port_print_station}`,
          );
          this._loaded = true;
        }, 10);
      });
    }
  };
}
export default new asyncState();
