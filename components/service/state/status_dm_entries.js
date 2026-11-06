/** Справочник кодов status_dm (без MobX) для рамок и сообщений сканирования. */
export const STATUS_DM_ENTRIES = [
  {
    status: 1,
    message: 'GTIN не соответствует заданию!',
    event: 'all',
    miniMsg: 'gtin',
  },
  {
    status: 2,
    message: 'Код находится в другом агрегате',
    event: 'all',
    miniMsg: 'уже в агрегате',
  },
  {
    status: 3,
    message: 'Неподходящий статус. Статус: ',
    event: 'all',
    miniMsg: 'статус',
  },
  {
    status: 4,
    message:
      'Операция запрещена! Вы пытаетесь добавить код который нарушает структурную вложенность',
    event: 'all',
    miniMsg: 'неподходящий',
  },
  {
    status: 5,
    message: 'Код не найден в базе данных',
    event: 'all',
    miniMsg: 'нет в БД',
  },
  {
    status: 6,
    message: 'Неподходящий уровень агрегата',
    event: 'all',
    miniMsg: 'агрегат неверный',
  },
  { status: 7, message: 'Код отбракован', event: 'all', miniMsg: 'брак' },
  {
    status: 8,
    message: 'Код не из текущего задания',
    event: 'all',
    miniMsg: 'задание неверное',
  },
  {
    status: 9,
    message: 'Задание завершено, работа с кодами запрещена',
    event: 'all',
    miniMsg: 'задание завершено',
  },
  {
    status: 10,
    message:
      'Это последний уровень агрегации, последующая сборка невозможна',
    event: 'all',
    miniMsg: 'последний уровень',
  },
  {
    status: 11,
    message: 'Код уже сериализован',
    event: 'serialization',
    miniMsg: 'ок',
  },
  {
    status: 12,
    message: 'Код не являестя кодом DataMatrix',
    event: 'serialization',
    miniMsg: 'не DataMatrix',
  },
  {
    status: 13,
    message: 'Код не является набором',
    event: 'set',
    miniMsg: 'не набор',
  },
  {
    status: 14,
    message: 'Недопустимый статус задания для сериализации',
    event: 'serialization',
    miniMsg: 'статус',
  },
  {
    status: 15,
    message: 'В задании сериализовано нужное количество КМ',
    event: 'serialization',
    miniMsg: 'все коды сериализованы',
  },
  {
    status: 16,
    message: 'Код уже отсканирован',
    event: 'all',
    miniMsg: 'ок',
  },
  {
    status: 17,
    message:
      'Отсканированный код является штучным, отсканируйте код агрегата',
    event: 'aggregate',
    miniMsg: 'штучный',
  },
  {
    status: 18,
    message: 'Код уже находится в составе',
    event: 'all',
    miniMsg: 'ок',
  },
  {
    status: 19,
    message: 'В состав запрещено добавлять агрегаты с нулевым вложением',
    event: 'aggregate',
    miniMsg: 'пустое агрегат',
  },
  {
    status: 20,
    message: 'Вы отсканировали преагрегат вместо агрегата',
    event: 'aggregate',
    miniMsg: 'преагрегат',
  },
  {
    status: 21,
    message:
      'В один состав агрегата запрещено добавлять коды, которые имеют разный статус',
    event: 'aggregate',
    miniMsg: 'статус',
  },
  {
    status: 22,
    message: 'Код не верифицирован! Его агрегация невозможна!',
    event: 'aggregate',
    miniMsg: 'не верифицирован',
  },
  {
    status: 23,
    message: 'Отсканирован код текущего агрегата',
    event: 'aggregate',
    miniMsg: 'текущий агрегат',
  },
  {
    status: 24,
    message:
      'Операция запрещена! Вы пытаетесь собрать агергат из пустого агрегата',
    event: 'aggregate',
    miniMsg: 'пустой агрегат',
  },
];
