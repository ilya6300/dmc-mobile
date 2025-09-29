import {makeAutoObservable} from 'mobx';
import state from './state';
import apiRequest from '../api/api.request';
import auto_test_settings from './auto_test_settings';
import state_aggregation from './state_aggregation';
import async_state from './async_state';
import state_autotest_serialisation from '../autoTest/serialisation/state_autotest_serialisation';
import state_autotest_reprint from '../autoTest/reprint/state_autotest_reprint';

class autoTestState {
  constructor() {
    makeAutoObservable(this);
  }

  // Апвтоматические параметры
  auto_test = false; // включение автотестирования
  manual_start = false; // запуск автотеста через кнопку
  indx = 0; // index в autoTestTasks
  indxDM = 0; // c какой КМ из задания начинаем отсчёт
  funcMove = null; // функция перехода на страницу
  listDM = null; // список км из задания
  intervalID = null; // интервал сброса
  dimensions = []; // уровни агрегатов
  wait = false; // принудительная пауза
  auto_scan_tasks = true; // определяет поведение взятие в работу задания для сериализации, путём сканирования или выбора из списка, если отключено
  printer_control_aggr_old = null; // Сохраняем настройки контроля печати
  reprint_indx = 0; // индекс уровня упаковки для функции selectRePrinting

  autoTestTasks = [
    {
      event: 'info',
      name: 'Инфо по коду',
      check: false,
      error: false,
      active: false,
      listError: [],
    },
    {
      event: 'tasks',
      name: 'Сериализация',
      check: false,
      error: false,
      active: false,
      level: 0, // 0 - без, 1 - один уровень, 2 - два уровня
      listError: [],
    },
    {
      event: 'printing',
      name: 'Повтор печати',
      check: false,
      error: false,
      active: false,
      // dataAggrDM: [], // массив напечатанных кодов агрегатов
      dataAggrDM: [{dm: `0103665585002299215-'TfjxiW3;L9`, tail: '93dGVz'}], // массив напечатанных кодов агрегатов

      listError: [],
    },
  ];

  setParametrs = (name, value) => {
    this[`${name}`] = value;
  };

  autoTestTasksNameUpdater = (name, value) => {
    this.autoTestTasks[name] = value;
  };
  autoTestTasksArrayUpdater = (name, value, index) => {
    this.autoTestTasks[index][name] = [
      ...this.autoTestTasks[index][name],
      value,
    ];
    console.log('autoTestTasksArrayUpdater 2', this.autoTestTasks[index][name]);
  };

  // Переход к следующей проверке по меню
  nextCheck = () => {
    console.log(
      'printing1 ',
      this.autoTestTasks[this.indx].event,
      'printing' === this.autoTestTasks[this.indx].event,
    );
    setTimeout(() => {
      this.setParametrs('indx', this.indx + 1);
      this.funcMove(this.autoTestTasks[this.indx]);
    }, 500);
  };

  // Получить уровни агрегата из задания
  getDemensions = resTaskID => {
    for (let key in resTaskID.dimensions) {
      this.dimensions = [
        ...this.dimensions,
        {
          name: resTaskID.dimensions[key].name,
          size: resTaskID.dimensions[key].size,
        },
      ];
    }
  };

  // Добавление сообщения в список ошибок
  addError = msg => {
    const msgID = this.autoTestTasks[this.indx].listError.find(m => m === msg);
    if (!msgID) {
      this.autoTestTasks[this.indx].listError = [
        ...this.autoTestTasks[this.indx].listError,
        msg,
      ];
    }
  };

  // Проверка счётчиков
  checkCountAfter = (count1, count2, msg) => {
    if (count1 !== count2) {
      this.addError(msg);
    }
  };

  // Обновить состояние основного класса autoTestTasks
  updateAutoTestTasks = (name, value) => {
    this.autoTestTasks[this.indx][`${name}`] = value;
  };

  // Запускаем тест и сперва считываем все данные
  startTesting = async funcMove => {
    if (
      !auto_test_settings.settings.task.taskid ||
      auto_test_settings.settings.task.taskid === ''
    )
      return state.visibleMessageServer(
        true,
        'В тестовом компоненте не указано задание',
      );
    this.funcMove = funcMove;
    const resTaskID = await apiRequest.getTask(
      auto_test_settings.settings.task.taskid,
    );
    if (resTaskID) {
      this.setParametrs('count_serialisation', resTaskID.amount);
      this.getDemensions(resTaskID);
      console.log('getDemensions', this.dimensions);
      this.listDM = (
        await apiRequest.getDmInTask(auto_test_settings.settings.task.taskid)
      ).map(dm => {
        const tail =
          dm.dm_93 !== '' && dm.dm_93 !== null
            ? `${dm.dm_93}`
            : dm.dm_91 !== '' &&
              dm.dm_91 !== null &&
              dm.dm_92 !== '' &&
              dm.dm_92 !== null
            ? `${dm.dm_91}${dm.dm_92}`
            : '';
        return {
          dm: dm.dm,
          status: dm.status,
          tail: tail,
          all_dm: `è${dm.dm}${tail}`,
        };
      });
      if (this.listDM !== null) {
        this.funcMove(this.autoTestTasks[this.indx]);
        return true;
      }
    } else {
      return state.visibleMessageServer(
        true,
        'Тестовое задание не найдено в БД',
      );
    }
  };

  // Метод приниающий в себя метод считывания марки с разных страниц
  autoTesting = async (func, closed, closed2) => {
    if (!this.manual_start) return;
    // Инфо по коду
    if (this.autoTestTasks[this.indx].event === 'info') {
      if (auto_test_settings.settings.dm_info.active) {
        state_autotest_serialisation.testInfoDM(func);
        this.updateAutoTestTasks('active', true);
      } else {
        this.nextCheck();
      }
    }
    // Сериализация
    if (this.autoTestTasks[this.indx].event === 'tasks') {
      if (auto_test_settings.settings.serialisation.active) {
        state_autotest_serialisation.testSerialisation(func, closed, closed2);
        this.updateAutoTestTasks('active', true);
      } else {
        this.nextCheck();
      }
    }
    // Повтор печати
    if (this.autoTestTasks[this.indx].event === 'printing') {
      if (auto_test_settings.settings.reprint.active) {
        state_autotest_reprint.testRePrint(func, closed);
      } else {
        this.nextCheck();
      }
    }
    console.log('autoTesting', this.listDM[0]);
  };
}
export default new autoTestState();
