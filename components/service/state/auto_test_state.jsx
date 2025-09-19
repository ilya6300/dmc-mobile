import {makeAutoObservable} from 'mobx';
import state from './state';
import apiRequest from '../api/api.request';
import auto_test_settings from './auto_test_settings';
import state_aggregation from './state_aggregation';
import async_state from './async_state';

class autoTestState {
  constructor() {
    makeAutoObservable(this);
  }

  // Апвтоматические параметры
  auto_test = false; // включение автотестирования
  manual_start = false; // запуск автотеста через кнопку
  indx = 0; // index в autoTestTasks
  indxDM = 320; // c какой КМ из задания начинаем отсчёт
  funcMove = null; // функция перехода на страницу
  listDM = null; // список км из задания
  intervalID = null; // интервал сброса
  dimensions = []; // уровни агрегатов
  wait = false; // принудительная пауза
  auto_scan_tasks = true; // определяет поведение взятие в работу задания для сериализации, путём сканирования или выбора из списка, если отключено
  printer_control_aggr_old = null; // Сохраняем настройки контроля печати
  dataAggrDM = []; // массив напечатанных кодов агрегатов

  setParametrs = (name, value) => {
    this[`${name}`] = value;
  };

  addDataAggrDM = aggr => {
    this.dataAggrDM = [...this.dataAggrDM, aggr];
  };

  fakeDMList = [
    {
      all_dm: 'è0103665585902190215)gWaaanOxpii↔93dGVz',
      dm: '0103665585902190215)gWvfKnOxpii',
      status: 10,
      tail: '↔93dGVz',
    },
  ];

  fakeDMStatusList = [50];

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
  ];

  // Переход к следующей проверке по меню
  nextCheck = () => {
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

  // Тест Инфо по коду
  testInfoDM = async func => {
    try {
      let i = 0;
      const intervalID = setInterval(async () => {
        await func(this.listDM[i]);
        if (i === 2) {
          clearInterval(intervalID);
          this.updateAutoTestTasks('check', true);
          this.setParametrs('indx', this.indx + 1);
          console.log('this.autoTestTasks', this.autoTestTasks);
          this.funcMove(this.autoTestTasks[this.indx]);
        }
        i++;
      }, auto_test_settings.settings.dm_info.dm_info_speed);
    } catch (e) {
      console.error('testInfoDM', e);
      this.updateAutoTestTasks('error', true);
    }
  };

  // Тест сериализации
  // iFakeDM = 0;
  serialisationFakeDM = async (func, closed, closed2) => {
    try {
      iFakeDM = 0;
      console.log(
        'serialisationFakeDM 1',
        this.fakeDMList,
        this.fakeDMList[iFakeDM].dm,
      );
      const intervalFakeDM = setInterval(async () => {
        console.log('serialisationFakeDM2', iFakeDM);

        await func(this.fakeDMList[iFakeDM].dm);
        iFakeDM = iFakeDM + 1;
        if (iFakeDM >= this.fakeDMList.length) {
          console.log('serialisationFakeDM 3');
          clearInterval(intervalFakeDM);
          this.serialisationFakeStatus(func, closed, closed2);
        }
      }, auto_test_settings.settings.serialisation.serialisation_speed);
    } catch (e) {
      console.error(e);
    }
  };

  serialisationFakeStatus = async (func, closed, closed2) => {
    let fakeStatusList = 0;
    console.log('serialisationFakeStatus 1', this.listDM[this.indxDM].dm),
      {status: this.fakeDMStatusList[fakeStatusList], fakeStatusList};
    const intervalFakeStatus = setInterval(async () => {
      const tempCount = state.count_verification;
      const resStatus = await apiRequest.patchDM(
        this.listDM[this.indxDM].dm,
        {status: this.fakeDMStatusList[fakeStatusList]},
        '',
        auto_test_settings.settings.task.taskid,
      );
      if (resStatus === 200) {
        //   console.log('resStatus.data.data 1', resStatus);

        const resFunc = await func(this.listDM[this.indxDM]);
        //   console.log('resStatus.data.data 2', this.listDM[this.indxDM]);
        if (resFunc) {
          const countCheck = await apiRequest.checkCountDM(
            auto_test_settings.settings.task.taskid,
          );
          console.log(
            'tempCount, countCheck.verified',
            tempCount,
            countCheck.verified,
          );
          if (countCheck) {
            this.checkCountAfter(
              tempCount,
              countCheck.verified,
              'Верифицировался КМ который не должен верифицироваться',
            );
          }
        }
      }

      console.log('fakeStatusList 1', fakeStatusList);
      if (fakeStatusList === this.fakeDMStatusList.length) {
        console.log('fakeStatusList 2');

        clearInterval(intervalFakeStatus);
        closed2(true);
        closed(false);
      }
      fakeStatusList++;
      this.setParametrs('indxDM', this.indxDM + 1);
    }, auto_test_settings.settings.serialisation.serialisation_speed);
  };

  testSerialisation = async (func, closed, closed2) => {
    try {
      if (
        auto_test_settings.settings.serialisation.count_serial_1 === null &&
        this.autoTestTasks[this.indx].level === 1
      ) {
        this.setParametrs(
          'printer_control_aggr_old',
          async_state.control_print_aggregation,
        );
        async_state.getStoreData('control_print_aggregation', false);
        auto_test_settings.getSizeAggregate();
      }
      // async_state.
      // count - сколько нужно отсканировать кодов
      const count =
        this.autoTestTasks[this.indx].level === 0
          ? auto_test_settings.settings.serialisation.count_serial_0
          : this.autoTestTasks[this.indx].level === 1
          ? auto_test_settings.settings.serialisation.count_serial_1
          : auto_test_settings.settings.serialisation.count_serial_2;
      let i = 0;
      this.intervalID = setInterval(async () => {
        // если wait и level с агрегированием, то ждём контрольное окно печати
        if (this.wait) return;

        if (!this.listDM[this.indxDM]) {
          this.setParametrs('wait', true);
          return state.visibleMessageServer(
            true,
            'КМ доступных к сериализации в задание нет',
          );
        }
        const resFunc = await func(this.listDM[this.indxDM]);
        if (
          this.listDM[this.indxDM].status === 10 ||
          this.listDM[this.indxDM].status === 20
        ) {
          if (resFunc) {
            i++;
            const tempCount = state.count_verification;
            const countCheck = await apiRequest.checkCountDM(
              auto_test_settings.settings.task.taskid,
            );
            if (countCheck) {
              this.checkCountAfter(
                tempCount,
                countCheck.verified,
                'Не прибавился счётчик верификации',
              );
            }
          }
        }
        if (i >= count) {
          if (this.autoTestTasks[this.indx].level === 0) {
            clearInterval(this.intervalID);
            await this.serialisationFakeDM(func, closed, closed2);
          } else {
            clearInterval(this.intervalID);
            closed2(true);
            closed(false);
          }
          // Проверка, есть ли последующие уровни с агрегатом для проверки
          if (this.dimensions[this.autoTestTasks[this.indx].level]) {
            this.autoTestTasks[this.indx].level =
              this.autoTestTasks[this.indx].level + 1;
          } else {
            this.setParametrs('indx', this.indx + 1);
            this.updateAutoTestTasks('check', true);
            async_state.getStoreData(
              'control_print_aggregation',
              this.printer_control_aggr_old,
            );
            console.log('Сериализация завершена');
          }
          return;
        }
        this.setParametrs('indxDM', this.indxDM + 1);
      }, auto_test_settings.settings.serialisation.serialisation_speed);
    } catch (e) {
      console.error('testSerialisation', e);
    }
  };

  // Метод приниающий в себя метод считывания марки с разных страниц
  autoTesting = async (func, closed, closed2) => {
    if (!this.manual_start) return;
    // Инфо по коду
    if (this.autoTestTasks[this.indx].event === 'info') {
      if (auto_test_settings.settings.dm_info.active) {
        this.testInfoDM(func);
        this.updateAutoTestTasks('active', true);
      } else {
        this.nextCheck();
      }
    }
    if (this.autoTestTasks[this.indx].event === 'tasks') {
      if (auto_test_settings.settings.serialisation.active) {
        this.testSerialisation(func, closed, closed2);
        this.updateAutoTestTasks('active', true);
      } else {
        this.nextCheck();
      }
    }
    console.log('autoTesting', this.listDM[0]);
  };
}
export default new autoTestState();
