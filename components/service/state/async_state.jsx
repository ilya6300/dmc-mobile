import AsyncStorage from '@react-native-async-storage/async-storage';
import { req, reqAggr, reqPrinter, reqWithoutV2 } from '../api/api.config';
import { Appearance } from 'react-native';
import { makeAutoObservable, runInAction } from 'mobx';
import state_template from './state_template';
import apiRequest from '../api/api.request';
import state_diagostik from './state_diagostik';
import state from './state';
import { req1C } from '../api/api.config1C';
import { applyElementColors } from '../../../style/var_style';

class asyncState {
  constructor() {
    makeAutoObservable(this);
  }

  setParameters = (name, value) => {
    this[name] = value;
  };

  getStoreDataStart = async (name, value) => {
    try {
      if (name === 'array_scan_camera') {
        // return (this.array_scan_camera = false);
      }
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
        const stored = await AsyncStorage.getItem(name);
        runInAction(() => {
          this[`${name}`] = stored;
        });
      }
      if (name === 'element_color') {
        applyElementColors(this.element_color);
      }
      await state.initAsyncSetting(name);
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
        (await AsyncStorage.getItem('black_theme')) === null ||
        theme === 'system'
      ) {
        await getthemeDevice();
      }
      if (theme === 'light') {
        this.getStoreData('black_theme', false);
      }
      if (theme === 'dark') {
        this.getStoreData('black_theme', true);
      }
    } catch (e) {
      console.error(e);
    }
  };

  getStoreData = async (name, value) => {
    this[`${name}`] = value;
    console.log(`Изменение настроек ${name} на ${value}`);

    if (name === 'element_color') {
      applyElementColors(value);
    }

    await AsyncStorage.setItem(name, String(value));
    if (name === 'aggr_tipografiya' && value === true) {
      runInAction(() => {
        this.control_print_aggregation = true;
        this.control_print_sets = true;
      });
      await AsyncStorage.setItem('control_print_aggregation', 'true');
      await AsyncStorage.setItem('control_print_sets', 'true');
    }
    if (
      (name === 'control_print_aggregation' && value === false) ||
      (name === 'control_print_sets' && value === false)
    ) {
      await AsyncStorage.setItem('aggr_tipografiya', 'false');
      this.aggr_tipografiya = false;
    }
    this.updateValidServer();
    await this.setUrlServer();
    await this.setUrlServerWithoutV2();
    await this.setUrlAggregation();
    await this.setUrlPrinter();
    await this.setUrl1C();
  };

  // true — сервер настроен (не 0.0.0.0 и не пустой)
  updateValidServer = () => {
    this.setParameters(
      'valid_server',
      Boolean(this.server) && this.server !== '0.0.0.0',
    );
  };

  setUrlServer = async () => {
    this.url = `http://${this.server}:${this.port}/api/v2/`;
    req.defaults.baseURL = this.url;
  };

  setUrlServerWithoutV2 = async () => {
    this.url_without_v2 = `http://${this.server}:${this.port}/`;
    reqWithoutV2.defaults.baseURL = this.url_without_v2;
  };

  setUrlAggregation = async () => {
    this.url_aggr = `http://${this.server}:${Number(this.port) + 1}/api/v2/`;
    reqAggr.defaults.baseURL = this.url_aggr;
  };

  setUrlPrinter = async () => {
    this.url_printer = `http://${this.server_editor}:${this.port_print_station}/api/v1/`;
    reqPrinter.defaults.baseURL = this.url_printer;
  };

  setUrl1C = async () => {
    this.url_1c = `http://${this._1с_url}:${this._1с_port}/${this._1с_name_bd}/hs/mobile/v1/`;
    req1C.defaults.baseURL = this.url_1c;
  };

  newApp = true; // Флаг говорящий о том, что приложение только что поставили впервые
  url = '';
  url_without_v2 = '';
  url_aggr = '';
  url_1c = '';
  url_printer = '';
  _loaded = false;
  server = '';
  server_editor = '';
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
  element_color = '#2196f3'; // Акцентный цвет элементов UI
  mode_scan_unit = true; // Изменение агрегата. true - отсканировать
  // один код, чтобы её изъять. false - отсканировать список код и изъять остальные
  mode_scan_to_print_status = false; // Разрешает или запрещает верифицировать задание, если статус задания готов к печати, идёт печать
  aggr_60_80 = false; // Разрешить агрегаты 60 и 80 статуса
  aggr_tipografiya = false; // Включить режим работы с типографскими кодами
  check_modal_speed_aggr = true; // Модальное окно подтверждения действий, при быстром изменении агрегации
  check_structure_dm = true; // Показывать результат сканирования структуры марки в "Информации по коду"
  allow_sleep = false; // Разрешить уходить приложению в сон
  big_font_my_text = false; // Увеличить шрифт компонента MyText
  // Логирование
  debug_mode = __DEV__; // Режим отладки (в dev-сборке включён по умолчанию)
  check_structure_dm = true; // проверять структуру штучного кода
  old_printer = ''; // Язык принтера, если выбран тип олд принтер ezpl или tspl
  package_weight_controll = false; // Флаг включающий видимость package_weight
  package_weight = 0; // Переменная для переменных печати brutto_weight_g и brutto_weight_kg.
  log_ID = 0; // добавляется к имени созданию логов
  visible_count_view = false; // Показывать компонент счётчиков задания
  new_ui_set_info = true; // Включен новый UI информации по набору
  array_scan_camera = false; // Массив сканированных кодов
  ignor_tasks = false; // Игнорировать проверку на задание

  _1с = false; // Работа с 1С
  _1с_login = '';
  _1с_password = '';
  _1с_url = '';
  _1с_port = '';
  _1с_name_bd = '';

  valid_server = false;

  checkSettings = async () => {
    try {
      await this.getStoreDataStart('server', '0.0.0.0');
      await this.getStoreDataStart('server_editor', this.server);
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

      await this.getStoreDataStart('scan_camera', false);
      await this.getStoreDataStart('auto_camera', false);
      await this.getStoreDataStart('auto_task_complite', false);
      await this.getStoreDataStart('control_print_aggregation', true);
      await this.getStoreDataStart('control_print_sets', true);
      await this.getStoreDataStart('mode_scan_unit', true);
      await this.getStoreDataStart('mode_scan_to_print_status', false);
      await this.getStoreDataStart('black_theme', false);
      await this.getStoreDataStart('element_color', '#2196f3');
      await this.getStoreDataStart('printer_free', false);
      await this.getStoreDataStart('old_printer', 'ezpl');
      await this.getStoreDataStart('template_free', false);
      await this.getStoreDataStart('check_modal_speed_aggr', true);
      await this.getStoreDataStart('debug_mode', true);
      await this.getStoreDataStart('aggr_60_80', false);
      await this.getStoreDataStart('package_weight', 0);
      await this.getStoreDataStart('package_weight_controll', false);
      await this.getStoreDataStart('aggr_tipografiya', false);
      await this.getStoreDataStart('check_structure_dm', true);
      await this.getStoreDataStart('allow_sleep', false);
      await this.getStoreDataStart('big_font_my_text', false);
      await this.getStoreDataStart('visible_count_view', false);
      await this.getStoreDataStart('_1с', false);
      await this.getStoreDataStart('_1с_login', 'DMC');
      await this.getStoreDataStart('_1с_password', '504dybeL');
      await this.getStoreDataStart('_1с_url', '');
      await this.getStoreDataStart('_1с_port', '80');
      await this.getStoreDataStart('_1с_name_bd', 'ut11_mobile');
      await this.getStoreDataStart('new_ui_set_info', true);
      await this.getStoreDataStart('array_scan_camera', false);
      await this.getStoreDataStart('ignor_tasks', false);
      this.updateValidServer();
      if (!this.valid_server) {
        state_template.setParameters('list_templates', []);
        this.setParameters('_loaded', true);
        return;
      }

      await this.setUrlServer();
      await this.setUrlServerWithoutV2();
      await this.setUrlAggregation();
      await this.setUrlPrinter();
      await this.setUrl1C();
      await this.getStoreTheme();
      state_template.setParameters('list_templates', []);
      this.setParameters('_loaded', true);
    } catch (e) {
      console.error(e);
      state_template.setParameters('list_templates', []);
      this.setParameters('_loaded', true);
    }
  };

  loadServerDataAfterSettings = async () => {
    if (!this.valid_server) {
      return;
    }
    try {
      await state_template.getListTemplates();
      await apiRequest.getMarkingOptionsIntegrations();
      await apiRequest.getWriteOffEvent();
      state_diagostik.writePortList();
    } catch (e) {
      console.error(e);
      if (state_template.list_templates === null) {
        state_template.setParameters('list_templates', []);
      }
    }
  };
}
export default new asyncState();
