import state_scan_code from './state_scan_code';

class structureDM {
  dm_group = [
    {
      lp: {
        id: 1,
        implemented: true, // Товарная группа внедрена
        unit_templates: [10], // Код шаблона
        short_name: 'Лёгкая промышленность', // Краткое наименование
        exp_date_required: false, // Требуется передача срока годности
        short_man_date: false, // Требуется передача даты производства
        vsd_required: false, // Требуется передача ВСД
        can_order_group_codes: false, // Можно по ТГ заказывать КИГУ
        can_dropout: false, // Доступно списание КМ
        volume_required: false, // Требуется объём в отчёте о нанесении
        group_templates: [], // Код шаблона КИГУ
        validators: [{ '01': 14, 21: 13, 91: 4, 92: 44, len: 85 }],
      },
    },
    {
      shoes: {
        id: 2,
        implemented: false, // Товарная группа внедрена
        unit_templates: [1], // Код шаблона
        short_name: 'Обувь', // Краткое наименование
        exp_date_required: false, // Требуется передача срока годности
        short_man_date: false, // Требуется передача даты производства
        vsd_required: false, // Требуется передача ВСД
        can_order_group_codes: false, // Можно по ТГ заказывать КИГУ
        can_dropout: false, // Доступно списание КМ
        volume_required: false, // Требуется объём в отчёте о нанесении
        group_templates: [1], // Код шаблона КИГУ
        validators: [{ '01': 14, 21: 13, 91: 4, 92: 44, len: 85 }],
      },
    },
    {
      tobacco: {
        id: 3,
        implemented: true, // Товарная группа внедрена
        unit_templates: [4], // Код шаблона
        short_name: 'Табак', // Краткое наименование
        exp_date_required: false, // Требуется передача срока годности
        short_man_date: false, // Требуется передача даты производства
        vsd_required: false, // Требуется передача ВСД
        can_order_group_codes: true, // Можно по ТГ заказывать КИГУ
        can_dropout: true, // Доступно списание КМ
        volume_required: false, // Требуется объём в отчёте о нанесении
        group_templates: [3], // Код шаблона КИГУ
        validators: [{ gtin: 14, ser_nr: 7, mrp: 4, val_code: 4, len: 29 }],
      },
    },
    {
      perfumery: {
        id: 4,
        implemented: false, // Товарная группа внедрена
        unit_templates: [9], // Код шаблона
        short_name: 'Парфюмерия', // Краткое наименование
        exp_date_required: false, // Требуется передача срока годности
        short_man_date: false, // Требуется передача даты производства
        vsd_required: false, // Требуется передача ВСД
        can_order_group_codes: true, // Можно по ТГ заказывать КИГУ
        can_dropout: false, // Доступно списание КМ
        volume_required: false, // Требуется объём в отчёте о нанесении
        group_templates: [9], // Код шаблона КИГУ
        validators: [{ '01': 14, 21: 13, 91: 4, 92: 44, len: 85 }],
      },
    },
    {
      tires: {
        id: 5,
        implemented: true, // Товарная группа внедрена
        unit_templates: [7], // Код шаблона
        short_name: 'Покрышки', // Краткое наименование
        exp_date_required: false, // Требуется передача срока годности
        short_man_date: false, // Требуется передача даты производства
        vsd_required: false, // Требуется передача ВСД
        can_order_group_codes: false, // Можно по ТГ заказывать КИГУ
        can_dropout: false, // Доступно списание КМ
        volume_required: false, // Требуется объём в отчёте о нанесении
        group_templates: [7], // Код шаблона КИГУ
        validators: [{ '01': 14, 21: 13, 91: 4, 92: 44, len: 85 }],
      },
    },
    {
      pharma: {
        id: 7,
        implemented: false, // Товарная группа внедрена
        unit_templates: [5], // Код шаблона
        short_name: 'Фармацевтика', // Краткое наименование
        exp_date_required: false, // Требуется передача срока годности
        short_man_date: false, // Требуется передача даты производства
        vsd_required: false, // Требуется передача ВСД
        can_order_group_codes: false, // Можно по ТГ заказывать КИГУ
        can_dropout: false, // Доступно списание КМ
        volume_required: false, // Требуется объём в отчёте о нанесении
        group_templates: [5], // Код шаблона КИГУ
        validators: [{ '01': 14, 21: 6, 93: 4, len: 31 }],
      },
    },
    {
      milk: {
        id: 8,
        implemented: true, // Товарная группа внедрена
        unit_templates: [20], // Код шаблона
        short_name: 'Молоко', // Краткое наименование
        exp_date_required: true, // Требуется передача срока годности
        short_man_date: true, // Требуется передача даты производства
        vsd_required: true, // Требуется передача ВСД
        can_order_group_codes: true, // Можно по ТГ заказывать КИГУ
        can_dropout: true, // Доступно списание КМ
        volume_required: false, // Требуется объём в отчёте о нанесении
        group_templates: [20], // Код шаблона КИГУ
        validators: [
          { '01': 14, 21: 6, 93: 4, len: 31 },
          { '01': 14, 21: 6, 93: 4, 3103: 6, len: 42 },
        ],
      },
    },
    {
      bicycle: {
        id: 9,
        implemented: false, // Товарная группа внедрена
        unit_templates: [11], // Код шаблона
        short_name: 'Велосипеды', // Краткое наименование
        exp_date_required: false, // Требуется передача срока годности
        short_man_date: false, // Требуется передача даты производства
        vsd_required: false, // Требуется передача ВСД
        can_order_group_codes: false, // Можно по ТГ заказывать КИГУ
        can_dropout: false, // Доступно списание КМ
        volume_required: false, // Требуется объём в отчёте о нанесении
        group_templates: [11], // Код шаблона КИГУ
        validators: [{ '01': 14, 21: 6, 93: 4, len: 31 }],
      },
    },
    {
      wheelchairs: {
        id: 10,
        implemented: true, // Товарная группа внедрена
        unit_templates: [12], // Код шаблона
        short_name: 'Мед. изделия', // Краткое наименование
        exp_date_required: true, // Требуется передача срока годности
        short_man_date: true, // Требуется передача даты производства
        vsd_required: false, // Требуется передача ВСД
        can_order_group_codes: true, // Можно по ТГ заказывать КИГУ
        can_dropout: false, // Доступно списание КМ
        volume_required: false, // Требуется объём в отчёте о нанесении
        group_templates: [12], // Код шаблона КИГУ
        validators: [{ '01': 14, 21: 13, 91: 4, 92: 44, len: 85 }],
      },
    },
    {
      otp: {
        id: 12,
        implemented: true, // Товарная группа внедрена
        unit_templates: [15], // Код шаблона
        short_name: 'Альт. табак', // Краткое наименование
        exp_date_required: false, // Требуется передача срока годности
        short_man_date: false, // Требуется передача даты производства
        vsd_required: false, // Требуется передача ВСД
        can_order_group_codes: true, // Можно по ТГ заказывать КИГУ
        can_dropout: true, // Доступно списание КМ
        volume_required: false, // Требуется объём в отчёте о нанесении
        group_templates: [14], // Код шаблона КИГУ
        validators: [{ gtin: 14, ser_nr: 7, mrp: 4, val_code: 4, len: 29 }],
      },
    },
    {
      water: {
        id: 13,
        implemented: true, // Товарная группа внедрена
        unit_templates: [16], // Код шаблона
        short_name: 'Вода', // Краткое наименование
        exp_date_required: true, // Требуется передача срока годности
        short_man_date: true, // Требуется передача даты производства
        vsd_required: false, // Требуется передача ВСД
        can_order_group_codes: true, // Можно по ТГ заказывать КИГУ
        can_dropout: true, // Доступно списание КМ
        volume_required: false, // Требуется объём в отчёте о нанесении
        group_templates: [16], // Код шаблона КИГУ
        validators: [{ '01': 14, 21: 13, 93: 4, len: 38 }],
      },
    },
    {
      beer: {
        id: 15,
        implemented: true, // Товарная группа внедрена
        unit_templates: [18], // Код шаблона
        short_name: 'Пиво', // Краткое наименование
        exp_date_required: true, // Требуется передача срока годности
        short_man_date: true, // Требуется передача даты производства
        vsd_required: false, // Требуется передача ВСД
        can_order_group_codes: true, // Можно по ТГ заказывать КИГУ
        can_dropout: true, // Доступно списание КМ
        volume_required: true, // Требуется объём в отчёте о нанесении
        group_templates: [18], // Код шаблона КИГУ
        validators: [
          { '01': 14, 21: 7, 93: 4, len: 32 },
          { '01': 14, 21: 7, 93: 4, 3353: 6, len: 43 },
        ],
      },
    },
    {
      ncp: {
        id: 16,
        implemented: true, // Товарная группа внедрена
        unit_templates: [22], // Код шаблона
        short_name: 'Никотин. прод.', // Краткое наименование
        exp_date_required: false, // Требуется передача срока годности
        short_man_date: false, // Требуется передача даты производства
        vsd_required: false, // Требуется передача ВСД
        can_order_group_codes: true, // Можно по ТГ заказывать КИГУ
        can_dropout: true, // Доступно списание КМ
        volume_required: false, // Требуется объём в отчёте о нанесении
        group_templates: [21], // Код шаблона КИГУ
        validators: [{ gtin: 14, ser_nr: 7, mrp: 4, val_code: 4, len: 29 }],
      },
    },
    {
      bio: {
        id: 17,
        implemented: true, // Товарная группа внедрена
        unit_templates: [30, 23], // Код шаблона
        short_name: 'БАД', // Краткое наименование
        exp_date_required: true, // Требуется передача срока годности
        short_man_date: true, // Требуется передача даты производства
        vsd_required: false, // Требуется передача ВСД
        can_order_group_codes: true, // Можно по ТГ заказывать КИГУ
        can_dropout: true, // Доступно списание КМ
        volume_required: false, // Требуется объём в отчёте о нанесении
        group_templates: [30, 23], // Код шаблона КИГУ
        validators: [
          { '01': 14, 21: 13, 91: 4, 92: 44, len: 85 },
          { '01': 14, 21: 13, 93: 4, len: 38 },
        ],
      },
    },
    {
      antiseptic: {
        id: 19,
        implemented: true, // Товарная группа внедрена
        unit_templates: [31, 25], // Код шаблона
        short_name: 'Антисептики', // Краткое наименование
        exp_date_required: true, // Требуется передача срока годности
        short_man_date: true, // Требуется передача даты производства
        vsd_required: false, // Требуется передача ВСД
        can_order_group_codes: true, // Можно по ТГ заказывать КИГУ
        can_dropout: true, // Доступно списание КМ
        volume_required: false, // Требуется объём в отчёте о нанесении
        group_templates: [31, 25], // Код шаблона КИГУ
        validators: [
          { '01': 14, 21: 13, 91: 4, 92: 44, len: 85 },
          { '01': 14, 21: 13, 93: 4, len: 38 },
        ],
      },
    },
    {
      seafood: {
        id: 21,
        implemented: true, // Товарная группа внедрена
        unit_templates: [27, 38], // Код шаблона
        short_name: 'Морепродукты', // Краткое наименование
        exp_date_required: true, // Требуется передача срока годности
        short_man_date: true, // Требуется передача даты производства
        vsd_required: true, // Требуется передача ВСД
        can_order_group_codes: true, // Можно по ТГ заказывать КИГУ
        can_dropout: false, // Доступно списание КМ
        volume_required: false, // Требуется объём в отчёте о нанесении
        group_templates: [27, 38], // Код шаблона КИГУ
        validators: [
          { '01': 14, 21: 6, 91: 4, 92: 44, len: 78 },
          { '01': 14, 21: 6, 93: 4, len: 31 },
        ],
      },
    },
    {
      nabeer: {
        id: 22,
        implemented: true, // Товарная группа внедрена
        unit_templates: [28], // Код шаблона
        short_name: 'Б/а пиво', // Краткое наименование
        exp_date_required: true, // Требуется передача срока годности
        short_man_date: true, // Требуется передача даты производства
        vsd_required: false, // Требуется передача ВСД
        can_order_group_codes: true, // Можно по ТГ заказывать КИГУ
        can_dropout: false, // Доступно списание КМ
        volume_required: true, // Требуется объём в отчёте о нанесении
        group_templates: [28], // Код шаблона КИГУ
        validators: [{ '01': 14, 21: 7, 93: 4, len: 32 }],
      },
    },
    {
      softdrinks: {
        id: 23,
        implemented: true, // Товарная группа внедрена
        unit_templates: [29], // Код шаблона
        short_name: 'Соки и б/а нап.', // Краткое наименование
        exp_date_required: true, // Требуется передача срока годности
        short_man_date: true, // Требуется передача даты производства
        vsd_required: false, // Требуется передача ВСД
        can_order_group_codes: true, // Можно по ТГ заказывать КИГУ
        can_dropout: false, // Доступно списание КМ
        volume_required: false, // Требуется объём в отчёте о нанесении
        group_templates: [29], // Код шаблона КИГУ
        validators: [{ '01': 14, 21: 13, 93: 4, len: 38 }],
      },
    },
    {
      vegetableoil: {
        id: 33,
        implemented: true, // Товарная группа внедрена
        unit_templates: [51, 40], // Код шаблона
        short_name: 'Раст. масло', // Краткое наименование
        exp_date_required: true, // Требуется передача срока годности
        short_man_date: true, // Требуется передача даты производства
        vsd_required: false, // Требуется передача ВСД
        can_order_group_codes: true, // Можно по ТГ заказывать КИГУ
        can_dropout: false, // Доступно списание КМ
        volume_required: false, // Требуется объём в отчёте о нанесении
        group_templates: [51, 40], // Код шаблона КИГУ
        validators: [
          { '01': 14, 21: 13, 93: 4, len: 38 },
          { '01': 14, 21: 13, 91: 4, 92: 44, len: 85 },
        ],
      },
    },
    {
      chemistry: {
        id: 35,
        implemented: true, // Товарная группа внедрена
        unit_templates: [46, 47], // Код шаблона
        short_name: 'Парфюм, косметика, химия', // Краткое наименование
        exp_date_required: true, // Требуется передача срока годности
        short_man_date: true, // Требуется передача даты производства
        vsd_required: false, // Требуется передача ВСД
        can_order_group_codes: true, // Можно по ТГ заказывать КИГУ
        can_dropout: false, // Доступно списание КМ
        volume_required: false, // Требуется объём в отчёте о нанесении
        group_templates: [46, 47], // Код шаблона КИГУ
        validators: [
          { '01': 14, 21: 6, 91: 4, 92: 44, len: 78 },
          { '01': 14, 21: 6, 93: 4, len: 31 },
        ],
      },
    },
    {
      conserve: {
        id: 32,
        implemented: true, // Товарная группа внедрена
        unit_templates: [48, 49], // Код шаблона
        short_name: 'Консервы', // Краткое наименование
        exp_date_required: true, // Требуется передача срока годности
        short_man_date: true, // Требуется передача даты производства
        vsd_required: true, // Требуется передача ВСД
        can_order_group_codes: true, // Можно по ТГ заказывать КИГУ
        can_dropout: false, // Доступно списание КМ
        volume_required: false, // Требуется объём в отчёте о нанесении
        group_templates: [48, 49], // Код шаблона КИГУ
        validators: [
          { '01': 14, 21: 6, 91: 4, 92: 44, len: 78 },
          { '01': 14, 21: 6, 93: 4, len: 31 },
        ],
      },
    },
    {
      petfood: {
        id: 20,
        implemented: true, // Товарная группа внедрена
        unit_templates: [26, 41], // Код шаблона
        short_name: 'Корма', // Краткое наименование
        exp_date_required: true, // Требуется передача срока годности
        short_man_date: true, // Требуется передача даты производства
        vsd_required: true, // Требуется передача ВСД
        can_order_group_codes: true, // Можно по ТГ заказывать КИГУ
        can_dropout: false, // Доступно списание КМ
        volume_required: false, // Требуется объём в отчёте о нанесении
        group_templates: [26, 41], // Код шаблона КИГУ
        validators: [
          { '01': 14, 21: 6, 91: 4, 92: 44, len: 78 },
          { '01': 14, 21: 6, 93: 4, len: 31 },
        ],
      },
    },
    {
      vetpharma: {
        id: 26,
        implemented: true, // Товарная группа внедрена
        unit_templates: [50], // Код шаблона
        short_name: 'Вет. прерпараты', // Краткое наименование
        exp_date_required: true, // Требуется передача срока годности
        short_man_date: true, // Требуется передача даты производства
        vsd_required: false, // Требуется передача ВСД
        can_order_group_codes: true, // Можно по ТГ заказывать КИГУ
        can_dropout: false, // Доступно списание КМ
        volume_required: false, // Требуется объём в отчёте о нанесении
        group_templates: [50], // Код шаблона КИГУ
        validators: [{ '01': 14, 21: 13, 91: 4, 92: 44, len: 85 }],
      },
    },
    {
      toys: {
        id: 27,
        implemented: true, // Товарная группа внедрена
        unit_templates: [34, 59], // Код шаблона
        short_name: 'Игрушки', // Краткое наименование
        exp_date_required: true, // Требуется передача срока годности
        short_man_date: true, // Требуется передача даты производства
        vsd_required: false, // Требуется передача ВСД
        can_order_group_codes: true, // Можно по ТГ заказывать КИГУ
        can_dropout: false, // Доступно списание КМ
        volume_required: false, // Требуется объём в отчёте о нанесении
        group_templates: [34, 59], // Код шаблона КИГУ
        validators: [
          { '01': 14, 21: 13, 91: 4, 92: 44, len: 85 },
          { '01': 14, 21: 6, 93: 4, len: 31 },
        ],
      },
    },
    {
      grocery: {
        id: 37,
        implemented: true, // Товарная группа внедрена
        unit_templates: [42, 43], // Код шаблона
        short_name: 'Бакалейная продукция', // Краткое наименование
        exp_date_required: true, // Требуется передача срока годности
        short_man_date: true, // Требуется передача даты производства
        vsd_required: false, // Требуется передача ВСД
        can_order_group_codes: false, // Можно по ТГ заказывать КИГУ
        can_dropout: false, // Доступно списание КМ
        volume_required: false, // Требуется объём в отчёте о нанесении
        group_templates: [42, 43], // Код шаблона КИГУ
        validators: [
          { '01': 14, 21: 13, 91: 4, 92: 44, len: 85 },
          { '01': 14, 21: 13, 93: 4, len: 38 },
        ],
      },
    },
    {
      construction: {
        id: 39,
        implemented: true, // Товарная группа внедрена
        unit_templates: [54, 53], // Код шаблона
        short_name: 'Строительные смеси', // Краткое наименование
        exp_date_required: true, // Требуется передача срока годности
        short_man_date: true, // Требуется передача даты производства
        vsd_required: false, // Требуется передача ВСД
        can_order_group_codes: true, // Можно по ТГ заказывать КИГУ
        can_dropout: false, // Доступно списание КМ
        volume_required: false, // Требуется объём в отчёте о нанесении
        group_templates: [54, 53], // Код шаблона КИГУ
        validators: [
          { '01': 14, 21: 13, 91: 4, 92: 44, len: 85 },
          { '01': 14, 21: 13, 93: 4, len: 38 },
        ],
      },
    },
    {
      autofluids: {
        id: 43,
        implemented: true, // Товарная группа внедрена
        unit_templates: [61, 60], // Код шаблона
        short_name: 'Моторные масла', // Краткое наименование
        exp_date_required: true, // Требуется передача срока годности
        short_man_date: true, // Требуется передача даты производства
        vsd_required: false, // Требуется передача ВСД
        can_order_group_codes: true, // Можно по ТГ заказывать КИГУ
        can_dropout: false, // Доступно списание КМ
        volume_required: false, // Требуется объём в отчёте о нанесении
        group_templates: [61, 60], // Код шаблона КИГУ
        validators: [
          { '01': 14, 21: 13, 91: 4, 92: 44, len: 85 },
          { '01': 14, 21: 13, 93: 4, len: 38 },
        ],
      },
    },
    {
      alcohol: {
        id: 11,
        implemented: false, // Товарная группа внедрена
        unit_templates: [], // Код шаблона
        short_name: 'Слабоалкогольные напитки', // Краткое наименование
        exp_date_required: true, // Требуется передача срока годности
        short_man_date: true, // Требуется передача даты производства
        vsd_required: false, // Требуется передача ВСД
        can_order_group_codes: true, // Можно по ТГ заказывать КИГУ
        can_dropout: false, // Доступно списание КМ
        volume_required: false, // Требуется объём в отчёте о нанесении
        group_templates: [], // Код шаблона КИГУ
        validators: [],
      },
    },
    {
      furs: {
        id: 14,
        implemented: false, // Товарная группа внедрена
        unit_templates: [], // Код шаблона
        short_name: 'Фармацевтическое сырьё, лекарственные средства', // Краткое наименование
        exp_date_required: true, // Требуется передача срока годности
        short_man_date: true, // Требуется передача даты производства
        vsd_required: false, // Требуется передача ВСД
        can_order_group_codes: true, // Можно по ТГ заказывать КИГУ
        can_dropout: false, // Доступно списание КМ
        volume_required: false, // Требуется объём в отчёте о нанесении
        group_templates: [], // Код шаблона КИГУ
        validators: [],
      },
    },
    {
      pharmaraw: {
        id: 38,
        implemented: false, // Товарная группа внедрена
        unit_templates: [], // Код шаблона
        short_name: 'Товары из натурального меха', // Краткое наименование
        exp_date_required: true, // Требуется передача срока годности
        short_man_date: true, // Требуется передача даты производства
        vsd_required: false, // Требуется передача ВСД
        can_order_group_codes: true, // Можно по ТГ заказывать КИГУ
        can_dropout: false, // Доступно списание КМ
        volume_required: false, // Требуется объём в отчёте о нанесении
        group_templates: [], // Код шаблона КИГУ
        validators: [],
      },
    },
    {
      electronics: {
        id: 6,
        implemented: false, // Товарная группа внедрена
        unit_templates: [], // Код шаблона
        short_name: 'Фотокамеры, фотовспышки и лампывспышки', // Краткое наименование
        exp_date_required: true, // Требуется передача срока годности
        short_man_date: true, // Требуется передача даты производства
        vsd_required: false, // Требуется передача ВСД
        can_order_group_codes: true, // Можно по ТГ заказывать КИГУ
        can_dropout: false, // Доступно списание КМ
        volume_required: false, // Требуется объём в отчёте о нанесении
        group_templates: [], // Код шаблона КИГУ
        validators: [],
      },
    },
    {
      radio: {
        id: 28,
        implemented: true, // Товарная группа внедрена
        unit_templates: [36, 37], // Код шаблона
        short_name: 'Радиоэлектроника', // Краткое наименование
        exp_date_required: false, // Требуется передача срока годности
        short_man_date: true, // Требуется передача даты производства
        vsd_required: false, // Требуется передача ВСД
        can_order_group_codes: true, // Можно по ТГ заказывать КИГУ
        can_dropout: false, // Доступно списание КМ
        volume_required: false, // Требуется объём в отчёте о нанесении
        group_templates: [36, 37], // Код шаблона КИГУ
        validators: [
          { '01': 14, 21: 13, 91: 4, 92: 44, len: 85 },
          { '01': 14, 21: 13, 93: 4, len: 38 },
        ],
      },
    },
    {
      opticfiber: {
        id: 34,
        implemented: true, // Товарная группа внедрена
        unit_templates: [44, 45], // Код шаблона
        short_name: 'Оптоволокно', // Краткое наименование
        exp_date_required: false, // Требуется передача срока годности
        short_man_date: true, // Требуется передача даты производства
        vsd_required: false, // Требуется передача ВСД
        can_order_group_codes: true, // Можно по ТГ заказывать КИГУ
        can_dropout: false, // Доступно списание КМ
        volume_required: false, // Требуется объём в отчёте о нанесении
        group_templates: [44, 45], // Код шаблона КИГУ
        validators: [
          { '01': 14, 21: 13, 91: 4, 92: 44, len: 85 },
          { '01': 14, 21: 13, 93: 4, len: 38 },
        ],
      },
    },
    {
      carparts: {
        id: 48,
        implemented: true, // Товарная группа внедрена
        unit_templates: [68, 69], // Код шаблона
        short_name: 'Автозапчасти', // Краткое наименование
        exp_date_required: false, // Требуется передача срока годности
        short_man_date: true, // Требуется передача даты производства
        vsd_required: false, // Требуется передача ВСД
        can_order_group_codes: true, // Можно по ТГ заказывать КИГУ
        can_dropout: false, // Доступно списание КМ
        volume_required: false, // Требуется объём в отчёте о нанесении
        group_templates: [68, 69], // Код шаблона КИГУ
        validators: [
          { '01': 14, 21: 13, 91: 4, 92: 44, len: 85 },
          { '01': 14, 21: 6, 93: 4, len: 31 },
        ],
      },
    },
    {
      cableraw: {
        id: 42,
        implemented: true, // Товарная группа внедрена
        unit_templates: [62, 63], // Код шаблона
        short_name: 'Кабели', // Краткое наименование
        exp_date_required: false, // Требуется передача срока годности
        short_man_date: true, // Требуется передача даты производства
        vsd_required: false, // Требуется передача ВСД
        can_order_group_codes: true, // Можно по ТГ заказывать КИГУ
        can_dropout: false, // Доступно списание КМ
        volume_required: false, // Требуется объём в отчёте о нанесении
        group_templates: [62, 63], // Код шаблона КИГУ
        validators: [
          { '01': 14, 21: 13, 91: 4, 92: 44, len: 85 },
          { '01': 14, 21: 13, 93: 4, len: 38 },
        ],
      },
    },
    {
      heater: {
        id: 41,
        implemented: true, // Товарная группа внедрена
        unit_templates: [57, 58], // Код шаблона
        short_name: 'Отопители', // Краткое наименование
        exp_date_required: false, // Требуется передача срока годности
        short_man_date: true, // Требуется передача даты производства
        vsd_required: false, // Требуется передача ВСД
        can_order_group_codes: false, // Можно по ТГ заказывать КИГУ
        can_dropout: false, // Доступно списание КМ
        volume_required: false, // Требуется объём в отчёте о нанесении
        group_templates: [57, 58], // Код шаблона КИГУ
        validators: [
          { '01': 14, 21: 6, 91: 4, 92: 44, len: 78 },
          { '01': 14, 21: 6, 93: 4, len: 31 },
        ],
      },
    },
    {
      sweets: {
        id: 45,
        implemented: true, // Товарная группа внедрена
        unit_templates: [66, 67], // Код шаблона
        short_name: 'Сладости', // Краткое наименование
        exp_date_required: true, // Требуется передача срока годности
        short_man_date: true, // Требуется передача даты производства
        vsd_required: false, // Требуется передача ВСД
        can_order_group_codes: true, // Можно по ТГ заказывать КИГУ
        can_dropout: false, // Доступно списание КМ
        volume_required: false, // Требуется объём в отчёте о нанесении
        group_templates: [66, 67], // Код шаблона КИГУ
        validators: [
          { '01': 14, 21: 13, 91: 4, 92: 44, len: 85 },
          { '01': 14, 21: 6, 93: 4, len: 31 },
        ],
      },
    },
    {
      fire: {
        id: 40,
        implemented: true, // Товарная группа внедрена
        unit_templates: [56, 55], // Код шаблона
        short_name: 'Пиротехника и Пожаротушение', // Краткое наименование
        exp_date_required: true, // Требуется передача срока годности
        short_man_date: true, // Требуется передача даты производства
        vsd_required: false, // Требуется передача ВСД
        can_order_group_codes: true, // Можно по ТГ заказывать КИГУ
        can_dropout: false, // Доступно списание КМ
        volume_required: false, // Требуется объём в отчёте о нанесении
        group_templates: [56, 55], // Код шаблона КИГУ
        validators: [
          { '01': 14, 21: 13, 91: 4, 92: 44, len: 85 },
          { '01': 14, 21: 6, 93: 4, len: 31 },
        ],
      },
    },
  ];

  checkGroupDm = dm => {
    let result = {
      dm: dm,
      fnc1: null,
      valid: false,
      gtin: '',
      tail: '',
    };
    if (dm === null) return;
    if (
      result?.dm.charCodeAt(0) === 232 ||
      result?.dm.charCodeAt(0) === 29 ||
      state_scan_code.fnc1
    ) {
      result = { ...result, fnc1: 'FNC1', dm: dm.slice(1) };
    }
    this.dm_group.forEach(d => {
      if (result.valid) return;
      const keys = Object.keys(d);
      keys.forEach(key => {
        if (
          !d[key].validators ||
          d[key].validators === null ||
          d[key].validators.length === 0
        ) {
          return;
        } else {
          d[key].validators.forEach(v => {
            const regValid = new RegExp(
              `^01\\d{${v['01']}}21.{${v[21]}}${
                v['91'] ? `.{${v['91'] + 2}}` : ''
              }${v['92'] ? `.{${v['92'] + 2}}` : ''}${
                v['93'] ? `.{${v['93'] + 2}}` : ''
              }`,
            );
            const regValidTabak = new RegExp(
              `^\\d{${v.gtin}}.{${v.ser_nr}}.{${v.mrp}}.{${v.val_code}}`,
            );
            const dmValid =
              result.dm.match(regValid) || result.dm.match(regValidTabak);
            if (dmValid && String(dmValid).length === v.len) {
              const regGTIN = new RegExp(`^01\\d{${v['01']}}`);
              const regGTINtabak = new RegExp(`^\\d{${v['gtin']}}`);
              const gtinLenght = v['01'];
              const gtin = String(
                result.dm.match(regGTIN) ||
                  String(result.dm.match(regGTINtabak)),
              ).slice(-gtinLenght);
              const tail =
                String(result.dm).replace(regGTINtabak, '') ||
                String(result.dm).replace(regGTIN, '').replace(//gm, ' GS ');
              result = { ...result, valid: true, gtin: gtin, tail: tail };
            }
          });
        }
      });
    });
    return result;
  };
}
export default new structureDM();
