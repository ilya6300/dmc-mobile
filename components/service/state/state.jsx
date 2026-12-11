import apiRequest from '../api/api.request';
import { Dimensions } from 'react-native';
import { makeAutoObservable, runInAction } from 'mobx';
import { error, mastBlue, tasksGreen } from '../../../style/var_style';
import state_debug from './state_debug';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { FileLogger, LogLevel } from 'react-native-file-logger';
import taskUtils from '../utils/task.utils';
import dataUtils from '../utils/data.utils';

class State {
  constructor() {
    makeAutoObservable(this);
  }

  version_server = '';
  device_id = ''; // id устройства
  device_tsd = true; // true - устройство ТСД, false - смартфон
  size_response = 50; // размер запросов
  count_verification = 0; // счётчик верификации (?)
  count_defects = 0;
  btn_cam_vivible = true; // ?
  scan_message = '';
  status_task = 0; // ?
  wDisplay = Dimensions.get('window').width;
  hDisplay = Dimensions.get('window').height;
  pingName = '';
  pingIndicator = '#929090e6';
  pingBorder = '#6c6c6ce6';
  dm = '';
  subscriptionType = 0; // 0 - нет лицензии, 1- есть (стандарт)
  subscriptionCompany = null; // есть ли подписка у компании
  isLoggerReady = false; // проверка на загружен ли модуль логирования
  visibleSetting = false; // показывать настройки печати

  appActive = true; // приложение активно и не свёрнуто

  // Закрытые настройки
  typography_sets = false; // Флаг активации режима типографских наборов
  private_settings = false; // Флаг разблокировки приватного раздела настроек
  supported_product_groups = null; // список поддерживаемых товарах групп в DMC
  ports_api = {
    port_8025: {
      start_time: null,
    },
    port_8026: {
      start_time: null,
    },
    port_8033: {
      start_time: null,
    },
  };

  upDateportsApi = (name_port, name, value) => {
    this.ports_api[name_port][name] = value;
  };

  startTime8025 = null;
  startTime8026 = null;
  startTime8033 = null;

  structureDm = {
    dm: null,
    flag: false,
    identifyResult: null,
    crpt: {
      eligible: false,
      loading: false,
      status: '',
      error: null,
    },
  };

  color_indicator = [
    // Цветовая индикация
    {
      status: 'error',
      color: error,
    },
    {
      status: 'ok',
      color: tasksGreen,
    },
    {
      status: 'info',
      color: mastBlue,
    },
    {
      status: 'neutral',
      color: '#00000000',
    },
    {
      status: 'warn',
      color: '#f08d1d',
    },
  ];
  color_indicator_messages = '#00000000'; // Цвет левой линии в окне сообщения

  server_msg_modal = false; // отображать ошибку сервера
  server_message = ''; // модальное сообщение об ошибке
  server_status = 0;
  server_ping = 0;
  loading_border_server_ping = 0;
  printing_in_progress = false;
  loadingPage = true;
  error_ping = false;
  modal_timeout = null;
  scan_allowed = true; // сканирование разрешено
  audio_error = true;
  modal_60_80 = false; // показывать модальное окно предупреждения, чтовозможно агрегировать коды со статусом 60 и 80
  status_bar = {
    visible: true,
    backgroundColor: '#61dafb',
  };
  reg_x_tail = /(93.*)|(91.*)|(92.*)|(310[0-5].*)|(8005.*)/; // глобальная переменная поиска хвоста

  retry = {
    function: null,
    modal: false,
    messages: '',
  };

  checkLifeCode = async (pg_name, emission_date) => {
    if (this.supported_product_groups === null) {
      await apiRequest.listCrptProductions();
    }

    const burnoutDays = taskUtils.productsFromTheTask(pg_name);
    if (
      burnoutDays != null &&
      !dataUtils.isDateValid(emission_date, burnoutDays)
    ) {
      return 'expired'; // истёкший
    }
  };

  // Список типов продукции вес, объём, штуки
  list_measure_unit = [
    { unit: 'W', unitRu: 'Вес', measureUnit: 'кг' },
    { unit: 'V', unitRu: 'Объём', measureUnit: 'л' },
    { unit: 'U', unitRu: 'Штуки', measureUnit: 'шт' },
  ];

  isChecking = false; // для корректного счётчика запросов
  pingTimer = null; // для корректного счётчика запросов

  langues_printer = [
    { name: 'ezpl', active: false },
    { name: 'tspl', active: false },
    { name: 'zpl', active: false },
  ];

  // Описание настроек при инициализации

  collectionAsyncSetting = [
    {
      name: 'scan_camera',
      nameRu: 'Встроенная камера андроида',
      description:
        'Включает встроенную камеру в андроиде, отключает сканирование через кнопку сканирования в ТСД',
    },
    {
      name: 'server',
      nameRu: 'ip-адрес сервера базы данных',
      description:
        'ip-адрес сервера, с которым будет взаимодействовать DMC mobile',
    },
    {
      name: 'server_editor',
      nameRu: 'Сервер редактора этикеток',
      description:
        'ip-адрес сервера редактора этикеток (print service), если он отделён от основного сервера DMC',
    },
    {
      name: 'port',
      nameRu: 'Порт API',
      description: 'Порт основных запросов по API',
    },
    {
      name: 'port_print_station',
      nameRu: 'Порт print service',
      description:
        'Порт print service, для взаимодействия с сервером редактора этикеток',
    },
    {
      name: 'printer_reprinting',
      nameRu: 'Настройки свободного принтера',
      description: 'Ранее сохраненный принтер для печати этикеток',
    },
    {
      name: 'template_reprinting',
      nameRu: 'Свободный шаблон',
      description:
        'Ранее сохраненный свободный(индивидуальный) шаблон для печати',
    },
    {
      name: 'auto_camera',
      nameRu: 'Автосканирование через камеру',
      description:
        'Если включена настройка "Автосканирование через камеру" камера андроида будет считывать коды мгновенно, если обнаружит код. Если данная настройка отключена, то сканирование происходит по кнопке на экране',
    },
    {
      name: 'array_scan_camera',
      nameRu: 'Мультикамера',
      description:
        'Режим одновременного считывания нескольких кодов через камеру смартфона',
    },
    {
      name: 'auto_task_complite',
      nameRu: 'Автоматически завершать задание',
      description:
        'Автоматически завершает задание в сериализации, если верифицированно нужное количество кодов из задания',
    },
    {
      name: 'control_print_aggregation',
      nameRu: 'Контролировать печать агрегата',
      description:
        'Контрольная проверка при агрегации. Необходимо отсканировать напечатанный код',
    },
    {
      name: 'control_print_sets',
      nameRu: 'Контролировать печать наборов',
      description:
        'Контрольная проверка при сборке наборов. Необходимо отсканировать напечатанный код',
    },
    {
      name: 'mode_scan_unit',
      nameRu: 'Изменение агрегата. Режим работы с отсканированными кодами',
      description:
        'Изменение агрегата. Если включена данная настройка, то при изменение агрегата будет произведена работа с отсканированными кодами. Если выключена, то работа производится с не отсканированными',
    },
    {
      name: 'mode_scan_to_print_status',
      nameRu:
        'Разрешить сериализацию, если статус задания "Готов к печати" или "Идёт печать"',
      description:
        'Если текущая настройка отключена, то запрещено брать задание в сериализацию, если задание имеет статус "Готов к печати" или "Идёт печать"',
    },
    {
      name: 'black_theme',
      nameRu: 'Тёмная тема',
      description: 'Режим тёмной или светлой темы',
    },
    {
      name: 'printer_free',
      nameRu: 'Свободный принтер',
      description: 'Включает или отключает работу с свободным принтером',
    },
    {
      name: 'old_printer',
      nameRu: 'Язык принтера для old printer',
      description:
        'Если на линии выбран old printer, DMC mobile будет подставлять в язык для печати указанную настройку',
    },
    {
      name: 'template_free',
      nameRu: 'Свободный шаблон',
      description: 'Включает или отключает работу со свободным шаблоном',
    },
    {
      name: 'check_modal_speed_aggr',
      nameRu: 'Окно подтверждения при быстром изменение',
      description:
        'Если данная настройка включена, то при быстром изменении агрегата будет появляется окно для подтверждения действий изъять или добавить код',
    },
    {
      name: 'debug_mode',
      nameRu: 'Режим отладки',
      description: 'Включает ответ от сервера в логи',
    },
    {
      name: 'aggr_60_80',
      nameRu: 'Разрешить работу с кодами нанесённые или введёнными в оборот',
      description:
        'Разрешает работать с кодами агрегата, если код агрегата имеет статус нанесён или введён в оборот',
    },
    {
      name: 'package_weight_controll',
      nameRu: 'Включает вес тары в агрегат (брутто)',
      description:
        'Если включена эта опция, то при сборе агрегата можно задать вес тары, который будет учитываться при сборе агрегата',
    },
    {
      name: 'package_weight',
      nameRu: 'Вес брутто тары',
      description:
        'Если включена настройка "Включает вес тары в агрегат (брутто)", то этот вес будет прибавляться к весу агрегата',
    },
    {
      name: 'aggr_tipografiya',
      nameRu: 'Включает работы с типографскими кодами агрегатами',
      description:
        'При включение этой настройки, при сборе агрегатов или наборов не будет направлена на печать этикетка, а контрольное окно будет ожидать отсканировать ранее заготовленный типографский код',
    },
    {
      name: 'check_structure_dm',
      nameRu: 'Проверка структуры кода',
      description:
        'Проверяет структуру и валидность кода в инфо по коду (отключено в текущей версии)',
    },
    {
      name: 'allow_sleep',
      nameRu: 'Разрешить уходить в сон',
      description:
        'Если данная настройка выключена, то устройству запрещено уходить в сон, пока активно приложение (отключено в текущей версии)',
    },
    {
      name: 'big_font_my_text',
      nameRu: 'Увеличенный текст',
      description: 'Увеличивает текст (в текущей версии частично)',
    },
    {
      name: '_1с',
      nameRu: 'Включена работа с 1С',
      description: 'Включает работу с 1С, отгрузку через расширение в 1С',
    },
    {
      name: '_1с_login',
      nameRu: 'Логин обмена 1С DMC mobile',
      description: 'Логин пользователя для обмена расширения 1С и DMC mobile',
    },
    {
      name: '_1с_password',
      nameRu: 'Пароль обмена 1С DMC mobile',
      description: 'Пароль пользователя для обмена расширения 1С и DMC mobile',
    },
    {
      name: '_1с_url',
      nameRu: 'Адрес базы 1С',
      description: 'ip-адрес сервера 1С',
    },
    {
      name: '_1с_port',
      nameRu: 'Порт базы 1С',
      description: 'порт сервера 1С',
    },
    {
      name: '_1с_name_bd',
      nameRu: 'Имя базы данных 1С',
      description: 'Имя базы данных 1С',
    },
    {
      name: 'log_ID',
      nameRu: 'Идентификатор для папки логов',
      description:
        'Если файл с логами не создался, то идентификатор увеличивается на один и пытается создать новый файл',
    },
    {
      name: 'visible_count_view',
      nameRu: 'Счётчики задания в отбраковке',
      description: 'Отображает счётчики задания в отбраковке',
    },
    {
      name: 'new_ui_set_info',
      nameRu: 'Новый интерфейс в наборах',
      description: 'Отображает новый интерфейс в наборах',
    },
    {
      name: 'black_theme',
      nameRu: 'Тёмная тема',
      description: 'Тёмная тема приложения',
    },
  ];

  initAsyncSetting = async name => {
    try {
      const _value = await AsyncStorage.getItem(name);
      const nameID = this.collectionAsyncSetting.find(el => name === el.name);
      if (nameID) {
        let value = '';
        if (_value === 'true') {
          value = 'Включено';
        } else if (_value === 'false') {
          value = 'Выключено';
        } else {
          value = _value || 'нет значения';
        }
        const logMsg = `Инициализация настроек: ${nameID.nameRu}. Значение: ${value}. Описание настройки: ${nameID.description}`;

        // Используем FileLogger
        console.log(logMsg);
      }
    } catch (e) {
      // Исправлено: catch должен принимать (e) или быть пустым catch {}
      console.error('Ошибка в логирование инициализации настроек:', e);
    }
  };

  list_months = [
    'январь',
    'февраль',
    'март',
    'апрель',
    'май',
    'июнь',
    'июль',
    'август',
    'сентябрь',
    'октябрь',
    'ноябрь',
    'декабрь',
  ];

  setParamrtersRetry = (name, value) => {
    this.retry[name] = value;
  };

  setStatusBar = visible => {
    // return
    if (visible !== undefined) {
      this.status_bar.visible = visible;
    }
  };

  setParameters = (parametr, value) => {
    this[`${parametr}`] = value;
  };

  resetStructureDm = () => {
    this.structureDm = {
      dm: null,
      flag: false,
      identifyResult: null,
      crpt: {
        eligible: false,
        loading: false,
        status: '',
        error: null,
      },
    };
  };

  setParametersStructureDM = (payloadOrDm, flag) => {
    if (payloadOrDm === null && (flag === false || flag === undefined)) {
      this.resetStructureDm();
      return;
    }
    if (
      typeof payloadOrDm === 'object' &&
      payloadOrDm !== null &&
      !Array.isArray(payloadOrDm)
    ) {
      this.structureDm = { ...this.structureDm, ...payloadOrDm };
      return;
    }
    this.structureDm = {
      ...this.structureDm,
      dm: payloadOrDm,
      flag: flag,
    };
  };

  setScanAllowed = boolean => {
    this.scan_allowed = boolean;
  };

  setErrorPing = async isError => {
    // Если мы перешли в статус "ОК", просто сбрасываем всё
    if (!isError) {
      if (this.pingTimer) clearTimeout(this.pingTimer);
      this.error_ping = false;
      return;
    }

    // Если уже есть ошибка и МЫ УЖЕ ЖДЕМ проверки — ничего не делаем
    // Это предотвратит наслоение таймеров от 3-х разных инстансов axios
    if (this.error_ping && this.isChecking) return;

    this.error_ping = true;
    this.isChecking = true;

    if (this.pingTimer) clearTimeout(this.pingTimer);

    this.pingTimer = setTimeout(async () => {
      try {
        await apiRequest.testServer();
      } finally {
        // Когда запрос завершился (удачно или нет), разрешаем следующую проверку
        this.isChecking = false;
        if (this.error_ping) {
          this.setErrorPing(true);
        }
      }
    }, 30000);
  };

  setPingIndicator = async ok => {
    const color =
      state_debug.accumulator < 150 &&
      state_debug.accumulator !== 'server error'
        ? tasksGreen
        : state_debug.accumulator >= 150 && state_debug.accumulator < 300
        ? 'orange'
        : error;
    if (ok) {
      this.pingName = state_debug.accumulator;
      // this.pingIndicator = color;
      this.pingBorder = color;
    } else {
      this.pingName = 'server error';
      this.pingIndicator = color;
    }
  };

  setLoadingPage = boolean => {
    this.loadingPage = boolean;
  };

  setPrintingInProgress = boolean => {
    this.printing_in_progress = boolean;
  };

  setRePrinting = boolean => {
    this.re_printing = boolean;
  };

  getColorStatus = (data, status) => {
    const statusID = data.find(d => d.status === status);
    if (statusID) {
      return statusID.color;
    }
  };

  visibleMessageServer = async (boolean, message, status) => {
    runInAction(() => {
      this.color_indicator_messages = this.getColorStatus(
        this.color_indicator,
        status || 'info',
      );
      if (this.modal_timeout) {
        clearTimeout(this.modal_timeout);
        this.modal_timeout = null;
      }
      if (boolean) {
        this.server_msg_modal = boolean;
        if (boolean) {
          this.server_message = message;
          this.modal_timeout = setTimeout(() => {
            runInAction(() => {
              this.server_msg_modal = false;
            });
          }, 4000);
        }
      } else if (message !== undefined && !boolean) {
        this.server_msg_modal = true;
        this.server_message = message;
      } else {
        this.server_msg_modal = false;
      }
    });
  };

  serverPing = async boolean => {
    if (boolean) {
      this.server_ping = this.server_ping + 1;
    } else {
      if (this.server_ping === 0) return;
      this.server_ping = this.server_ping - 1;
    }
  };

  setBtnCamVisible = boolean => {
    this.btn_cam_vivible = boolean;
  };
  readCounterVerification = async (count_verified, defect_counter) => {
    this.count_verification = count_verified;
    this.count_defects = defect_counter;
  };

  countIncrementVerification = async () => {
    return (this.count_verification = this.count_verification + 1);
  };

  countDecrementsVerification = async () => {
    this.count_defects = this.count_defects + 1;
    this.count_verification = this.count_verification - 1;
  };

  setServerStatus = status => {
    this.server_status = status;
  };

  writeScanMessage = async msg => {
    this.scan_message = msg;
  };

  setTypographySets = value => {
    runInAction(() => {
      this.typography_sets = value;
      if (value) {
        console.log(
          'Включена настройка позволяющая собирать наборы из типографских вложений',
        );
      } else {
        console.log(
          'Выключена настройка позволяющая собирать наборы из типографских вложений',
        );
      }
    });
  };

  checkVersionServer = ver => {
    const version = String(this.version_server).includes(ver);
    return version;
  };

  setPrivateSettings = value => {
    runInAction(() => {
      this.private_settings = value;
    });
  };
}

export default new State();
