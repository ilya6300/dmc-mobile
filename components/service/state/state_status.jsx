import { makeAutoObservable } from 'mobx';
import state from './state';
import state_aggregation from './state_aggregation';

class stateStatus {
  constructor() {
    makeAutoObservable(this);
  }

  // Статичные массивы статусов из других систем
  status_dm_info = [
    {
      name: 'EMITTED',
      status: 10,
      info: 'Эмитирован (Загружен из ЧЗ)',
    },
    {
      name: 'PRINTED',
      status: 20,
      info: 'Распечатан',
    },
    {
      name: 'VERIFIED',
      status: 30,
      info: 'Верифицирован (Сериализован)',
    },
    {
      name: 'EXPORTED',
      status: 40,
      info: 'Выгружен во внешнюю систему',
    },
    {
      name: 'DISCARDED',
      status: 50,
      info: 'Отбракован',
    },
    {
      name: 'APPLIED',
      status: 60,
      info: 'Нанесён (Отчёт о нанесении принят ЧЗ)',
    },
    {
      name: 'AGGREGATED',
      status: 70,
      info: 'Код агрегирован',
    },
    {
      name: 'INTRODUCED',
      status: 80,
      info: 'Введён в оборот',
    },
    {
      name: 'WRITTEN_OFF',
      status: 90,
      info: 'Списан',
    },
    {
      name: 'RETIRED',
      status: 100,
      info: 'Выбыл',
    },
    {
      name: 'DISAGGREGATION',
      status: 110,
      info: 'Разагрегирован',
    },
  ];

  status_task = [
    {
      name: 'CREATING',
      status: -1,
      info: 'Новое задание',
    },
    {
      name: 'NEW',
      status: 0,
      info: 'Задание создано',
    },
    {
      name: 'WAIT_FOR_DM',
      status: 1,
      info: 'В ожидании КМ',
    },
    {
      name: 'READY',
      status: 2,
      info: 'Передайте задание в работу',
    },
    {
      name: 'READY_TO_PRINT',
      status: 3,
      info: 'Готово к печати',
    },
    {
      name: 'PRINTING',
      status: 4,
      info: 'Идёт печать кодов маркировки',
    },
    {
      name: 'DONE_PRINTING',
      status: 5,
      info: 'Печать кодов завершена',
    },
    {
      name: 'READY_FOR_SERIALIZATION',
      status: 6,
      info: 'Готово к сериализации на линии',
    },
    {
      name: 'SERIALIZING',
      status: 7,
      info: 'Идёт процесс сериализации на линии',
    },
    {
      name: 'DONE_SERIALIZING',
      status: 8,
      info: 'Сериализация на линии завершена',
    },
    {
      name: 'READY_FOR_APPLY',
      status: 9,
      info: 'Требуется отправить отчёт о нанесении КМ',
    },
    {
      name: 'SENT_FOR_APPLY',
      status: 10,
      info: 'Отчёт о нанесении КМ передан в ЧЗ',
    },
    {
      name: 'APPLIED',
      status: 11,
      info: 'Отчёт о нанесении КМ принят. Проверка статусов КМ',
    },
    {
      name: 'READY_FOR_INTRODUCE',
      status: 12,
      info: 'Можно передать данные для ввода в оборот',
    },
    {
      name: 'SENT_FOR_INTRODUCE',
      status: 13,
      info: 'Данные о вводе в оборот переданы в ЧЗ',
    },
    {
      name: 'INTRODUCED',
      status: 14,
      info: 'КМ введены в оборот. Проверка статусов КМ',
    },
    {
      name: 'READY_FOR_AGGREGATION',
      status: 15,
      info: 'Можно передать данные по агрегатам',
    },
    {
      name: 'SENT_AGGREGATION',
      status: 16,
      info: 'Данные агрегатов переданы в ЧЗ',
    },
    {
      name: 'AGGREGATED',
      status: 17,
      info: 'Агрегаты сформированы в ЧЗ. Проверка статусов кодов',
    },
    {
      name: 'WRITE_OFF',
      status: 21,
      info: 'Передаём списание отбракованных КМ',
    },
    {
      name: 'SENT_WRITE_OFF',
      status: 22,
      info: 'Списание отбракованных КМ передано в ЧЗ',
    },
    {
      name: 'WRITTEN_OFF',
      status: 23,
      info: 'КМ Списаны. Проверка статусов кодов',
    },
    {
      name: 'READY_FOR_MANUAL_AGGREGATION',
      status: 60,
      info: 'Готово к ручной сборке агрегатов',
    },
    {
      name: 'AGGREGATING',
      status: 61,
      info: 'Идёт процесс сборки агрегатов',
    },
    {
      name: 'DONE_AGGREGATING',
      status: 62,
      info: 'Сборка агрегатов завершена',
    },
    {
      name: 'CULLING',
      status: 70,
      info: 'Идёт процесс отбраковки',
    },
    {
      name: 'DONE_CULLING',
      status: 75,
      info: 'Процесс отбраковки завершён',
    },
    {
      name: 'DATA_EXPORT',
      status: 80,
      info: 'Выгрузка данных',
    },
    {
      name: 'CLEANUP',
      status: 90,
      info: 'Освобождение неиспользованных КМ',
    },
    {
      name: 'DELETING',
      status: 98,
      info: 'Удаление задания',
    },
    {
      name: 'FINISHED',
      status: 99,
      info: 'Работа с заданием завершена',
    },
    {
      name: 'DELETED',
      status: 100,
      info: 'Удалено',
    },
  ];

  status_task_1c = [
    {
      status: 0,
      name: 'undefined',
      info: 'Неопределено, в обмене АПИ не участвует',
    },
    {
      status: 10,
      name: 'created',
      info: 'Создан',
    },
    {
      status: 20,
      name: 'ReadyForUploadToDCT',
      info: 'Готов к выгрузке в ТСД – использовать для определения что док готов к загрузке)',
    },
    {
      status: 30,
      name: 'UploadedToDCT',
      info: 'Выгружен в тсд – примет значение после получения PATCH от клиента что документ получен, для исключения выдачи готовых для других тсд',
    },
    {
      status: 40,
      name: 'DownloadedFromDCT',
      info: 'Загружен из ТСД',
    },
    {
      status: 50,
      name: 'CompletedPartially',
      info: 'Завершен частично, т.е. не все отсканировали',
    },
    {
      status: 60,
      name: 'Completed',
      info: 'Завершен полностью',
    },
    {
      status: 70,
      name: 'Errors',
      info: 'Содержит ошибки',
    },
  ];

  // Статичные массивы статусов которые отображаются в приложение и динамически изменяемые параметры ошибок

  // Изменение значений у объекта status_printer
  setParametersStatusPrinter = value => {
    this.status_printer.error = value;
    this.status_printer.status_error = null;
  };

  // Получить ошибку печати
  getMessageStatusPrinter = status => {
    if (status) {
      const statusID = this.status_printer.data.find(s => s.status === status);
      if (statusID) {
        this.status_printer.message = statusID.message;
        this.status_printer.status_error = status;
        return statusID.message;
      }
    }
  };
  // Записать ошибку печати
  writeErrorPrinter = status => {
    this.setParametersStatusPrinter(true);
    this.getMessageStatusPrinter(status);
  };
  // Получить сообщение об ошибке у принтера
  showMessageStatusPrinter = () => {
    console.error(`${this.status_printer.message}`);
    return state.visibleMessageServer(
      false,
      `${this.status_printer.message}`,
      'error',
    );
  };

  status_printer = {
    error: false,
    type_event: '',
    message: '',
    status_error: null,
    data: [
      {
        status: 1,
        message: 'Принтер найден. Готов к работе',
      },
      {
        status: 2,
        message:
          'Ошибка! Принтер не найден! Убедитесь, в правильности настроек линии и приложения! Убедитесь, что выбранный принтер существует!',
      },
      {
        status: 3,
        message:
          'Принтер найден. Но выбран язык принетра, который не поддерживается приложением!. В текущей версии реализована работа с TSC (tspl), Godex (ezpl) и old printer',
      },
      {
        status: 10,
        message: 'Шаблон найден. Готов к печати!',
      },
      {
        status: 11,
        message:
          'Печать невозможна! Возможные причины: не найден шаблон, не установлен редактор этикеток DMC или порт 8033 недоступен',
      },
    ],
  };

  // Изменение значений у объекта status_dm
  setParametersStatusCode = value => {
    this.status_dm.error = value;
    this.status_dm.message = '';
  };

  // Записать ошибку при сканирование кода
  writeErrorCode = (status, code) => {
    this.setParametersStatusCode(true);
    this.getMessageStatusCode(status, code);
  };

  // Получить ошибку при сканирование кода
  getMessageStatusCode = (status, code) => {
    if (status) {
      const statusID = this.status_dm.data.find(s => s.status === status);
      if (statusID) {
        this.status_dm.message = `${statusID.message} ${code}`;
        this.showMessageStatusCode();
        return statusID.message;
      }
    }
  };
  // Получить сообщение об ошибке при сканирование кода
  showMessageStatusCode = () => {
    state.setParameters('server_msg_modal', false);
    console.error(`${this.status_dm.message}`);
    if (
      (state_aggregation.type_aggretion === 'new' &&
        state_aggregation.agregationLoading) ||
      (state_aggregation.type_aggretion === 'serialization' &&
        state_aggregation.agregationLoading) ||
      (state_aggregation.type_aggretion === 'patch' &&
        state_aggregation.agregationLoading) ||
      (state_aggregation.type_aggretion === 'speed' &&
        state_aggregation.agregationLoading)
    ) {
      return;
    }
    state.visibleMessageServer(true, `${this.status_dm.message}`, 'error');
  };

  status_dm = {
    error: false,
    type_event: '',
    message: '',
    data: [
      { status: 1, message: 'GTIN не соответствует заданию!', event: 'all' },
      { status: 2, message: 'Код находится в другом агрегате', event: 'all' },
      { status: 3, message: 'Неподходящий статус. Статус: ', event: 'all' },
      {
        status: 4,

        message:
          'Операция запрещена! Вы пытаетесь добавить код который нарушает структурную вложенность',
        event: 'all',
      },
      { status: 5, message: 'Код не найден в базе данных', event: 'all' },
      { status: 6, message: 'Неподходящий уровень агрегата', event: 'all' },
      { status: 7, message: 'Код отбракован', event: 'all' },
      { status: 8, message: 'Код не из текущего задания', event: 'all' },
      {
        status: 9,
        message: 'Задание завершено, работа с кодами запрещена',
        event: 'all',
      },
      {
        status: 10,
        message:
          'Это последний уровень агрегации, последующая сборка невозможна',
        event: 'all',
      },
      { status: 11, message: 'Код уже сериализован', event: 'serialization' },
      {
        status: 12,
        message: 'Код не являестя кодом DataMatrix',
        event: 'serialization',
      },
      { status: 13, message: 'Код не является набором', event: 'set' },
      {
        status: 14,
        message: 'Недопустимый статус задания для сериализации',
        event: 'serialization',
      },
      {
        status: 15,
        message: 'В задании сериализовано нужное количество КМ',
        event: 'serialization',
      },
      { status: 16, message: 'Код уже отсканирован', event: 'all' },
      {
        status: 17,
        message:
          'Отсканированный код является штучным, отсканируйте код агрегата',
        event: 'aggregate',
      },
      {
        status: 18,
        message: 'Код уже находится в составе',
        event: 'all',
      },
      {
        status: 19,
        message: 'В состав запрещено добавлять агрегаты с нулевым вложением',
        event: 'aggregate',
      },
      {
        status: 20,
        message: 'Вы отсканировали преагрегат вместо агрегата',
        event: 'aggregate',
      },
      {
        status: 21,
        message:
          'В один состав агрегата запрещено добавлять коды, которые имеют разный статус',
        event: 'aggregate',
      },
      {
        status: 22,
        message: 'Код не верифицирован! Его агрегация невозможна!',
        event: 'aggregate',
      },
      {
        status: 23,
        message: 'Отсканирован код текущего агрегата',
        event: 'aggregate',
      },
      {
        status: 24,
        message:
          'Операция запрещена! Вы пытаетесь собрать агергат из пустого агрегата',
        event: 'aggregate',
      },
    ],
  };
}

export default new stateStatus();
