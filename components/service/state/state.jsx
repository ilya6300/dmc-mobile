import apiRequest from '../api/api.request';
import { Dimensions } from 'react-native';
import { makeAutoObservable, runInAction } from 'mobx';
import { error, mastBlue, tasksGreen } from '../../../style/var_style';
import state_debug from './state_debug';

class State {
  constructor() {
    makeAutoObservable(this);
  }

  urlApkFileManager =
    'https://downloader.disk.yandex.ru/disk/0b96208142b1767757dad7aafb4af24024e764950066ae850a063cb74d11ddd1/69cd22b1/qqwbX3ohbMlD42umm_UyR8yGJXbuk37XVV-xlR6P0rb8tehJNNBbSIRIaveNxqplNygfATDtVZaCd8zSf04hUg%3D%3D?uid=0&filename=rs-provodnik.apk&disposition=attachment&hash=PXn%2B1Gi3xze21afjRYlio/xeh7/UPAykSktiixGHsML6G2Lp7wpSuVHSfF1qXJIyq/J6bpmRyOJonT3VoXnDag%3D%3D&limit=0&content_type=application%apk&owner_uid=332756964&fsize=31169122&hid=a08f684b9a2a6707453d903f72f5db7a&media_type=compressed&tknv=v3';
  device_id = ''; // id устройства
  device_tsd = true; // true - устройство ТСД, false - смартфон
  size_response = 500; // размер запросов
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
  licensing = true; // лицензия есть
  appActive = true; // приложение активно и не свёрнуто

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
  reg_x_tail = /(93.*)|(91.*)|(92.*)|(3103.*)|(8005.*)/g; // глобальная переменная поиска хвоста

  retry = {
    function: null,
    modal: false,
    messages: '',
  };

  isChecking = false; // для корректного счётчика запросов
  pingTimer = null; // для корректного счётчика запросов

  langues_printer = [
    { name: 'ezpl', active: false },
    { name: 'tspl', active: false },
    { name: 'zpl', active: false },
  ];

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
    if (visible !== undefined) {
      this.status_bar.visible = visible;
    }
  };

  setParameters = (parametr, value) => {
    this[`${parametr}`] = value;
  };

  setParametersStructureDM = (dm, flag) => {
    this.structureDm = { ...this.structureDm, dm: dm, flag: flag };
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
}

export default new State();
