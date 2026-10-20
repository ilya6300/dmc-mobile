import { makeAutoObservable } from 'mobx';
import state_scan_code from './state_scan_code';
import state from './state';
import state_aggregation from './state_aggregation';
import { parseGs1Weight } from '../utils/gs1Weight';

// Символы-разделители
const GS = '\x1D'; // Group Separator (ASCII 29)
const FNC1_CODES = [29, 232]; // Коды символа FNC1

/**
 * Удаляет все GS/FNC1 символы из строки
 */
const removeGS = dm => {
  if (!dm) return '';
  return dm.replace(/\x1D/g, '').replace(/\x0C/g, '').replace(/\xE8/g, '');
};

/** Конечный GS-сегмент веса/объёма: AI 3100–3105 или 3353 + N6 */
const WEIGHT_VOLUME_SUFFIX_RE = /\x1D(?:310[0-5]|3353)\d{6}$/;

const stripWeightVolumeSuffix = (rawDm, cleanDm) => {
  if (!rawDm || !cleanDm || !WEIGHT_VOLUME_SUFFIX_RE.test(rawDm)) {
    return cleanDm;
  }
  return cleanDm.slice(0, -10);
};

const isEan13 = rawCode => /^\d{13}$/.test(rawCode);

/** Контрольная цифра EAN-13 — тот же алгоритм, что в generatorEAN13 (state_variable.jsx) */
const validateEan13Checksum = code13 => {
  const ean12 = code13.slice(0, 12);
  let oddSum = 0;
  let evenSum = 0;
  for (let i = 0; i < ean12.length; i++) {
    const digit = Number(ean12[i]);
    if (i % 2 === 0) {
      oddSum += digit;
    } else {
      evenSum += digit;
    }
  }
  const totalSum = oddSum + evenSum * 3;
  const controlDigit = (10 - (totalSum % 10)) % 10;
  return controlDigit === Number(code13[12]);
};

class structureDM {
  constructor() {
    makeAutoObservable(this);
  }

  // Полный справочник товарных групп (48 групп)
  dm_group = [
    {
      lp: {
        id: 1,
        implemented: true,
        unit_templates: [10],
        short_name: 'Лёгкая промышленность',
        exp_date_required: false,
        short_man_date: false,
        vsd_required: false,
        can_order_group_codes: false,
        can_dropout: false,
        volume_required: false,
        weight_required: false,
        group_templates: [],
        validators: [{ '01': 14, 21: 13, 91: 4, 92: 44, len: 83 }],
      },
    },
    {
      shoes: {
        id: 2,
        implemented: false,
        unit_templates: [1],
        short_name: 'Обувь',
        exp_date_required: false,
        short_man_date: false,
        vsd_required: false,
        can_order_group_codes: false,
        can_dropout: false,
        volume_required: false,
        weight_required: false,
        group_templates: [1],
        validators: [{ '01': 14, 21: 13, 91: 4, 92: 44, len: 83 }],
      },
    },
    {
      tobacco: {
        id: 3,
        implemented: true,
        unit_templates: [4],
        short_name: 'Табак',
        exp_date_required: false,
        short_man_date: false,
        vsd_required: false,
        can_order_group_codes: true,
        can_dropout: true,
        volume_required: false,
        weight_required: false,
        group_templates: [3],
        validators: [
          { '01': 14, 21: 7, 93: 4, len: 31 },
          { '01': 14, 21: 7, 8005: 6, 93: 4, len: 41 },
        ],
      },
    },
    {
      perfumery: {
        id: 4,
        implemented: true,
        unit_templates: [9],
        short_name: 'Парфюмерия',
        exp_date_required: false,
        short_man_date: false,
        vsd_required: false,
        can_order_group_codes: false,
        can_dropout: false,
        volume_required: false,
        weight_required: false,
        group_templates: [9],
        validators: [{ '01': 14, 21: 13, 91: 4, 92: 44, len: 83 }],
      },
    },
    {
      tires: {
        id: 5,
        implemented: true,
        unit_templates: [7],
        short_name: 'Покрышки',
        exp_date_required: false,
        short_man_date: false,
        vsd_required: false,
        can_order_group_codes: false,
        can_dropout: false,
        volume_required: false,
        weight_required: false,
        group_templates: [7],
        validators: [{ '01': 14, 21: 13, 91: 4, 92: 44, len: 83 }],
      },
    },
    {
      pharma: {
        id: 7,
        implemented: false,
        unit_templates: [5],
        short_name: 'Фармацевтика',
        exp_date_required: false,
        short_man_date: false,
        vsd_required: false,
        can_order_group_codes: false,
        can_dropout: false,
        volume_required: false,
        weight_required: false,
        group_templates: [5],
        validators: [{ '01': 14, 21: 6, 93: 4, len: 30 }],
      },
    },
    {
      milk: {
        id: 8,
        implemented: true,
        unit_templates: [20],
        short_name: 'Молоко',
        exp_date_required: true,
        short_man_date: true,
        vsd_required: true,
        can_order_group_codes: true,
        can_dropout: true,
        volume_required: false,
        weight_required: false,
        group_templates: [20],
        validators: [
          { '01': 14, 21: 6, 93: 4, len: 30 },
          { '01': 14, 21: 6, 93: 4, 3103: 6, len: 38 },
        ],
      },
    },
    {
      bicycle: {
        id: 9,
        implemented: false,
        unit_templates: [11],
        short_name: 'Велосипеды',
        exp_date_required: false,
        short_man_date: false,
        vsd_required: false,
        can_order_group_codes: false,
        can_dropout: false,
        volume_required: false,
        weight_required: false,
        group_templates: [11],
        validators: [{ '01': 14, 21: 6, 93: 4, len: 30 }],
      },
    },
    {
      wheelchairs: {
        id: 10,
        implemented: true,
        unit_templates: [12],
        short_name: 'Мед. изделия',
        exp_date_required: true,
        short_man_date: true,
        vsd_required: false,
        can_order_group_codes: true,
        can_dropout: false,
        volume_required: false,
        weight_required: false,
        group_templates: [12],
        validators: [{ '01': 14, 21: 13, 91: 4, 92: 44, len: 83 }],
      },
    },
    {
      otp: {
        id: 12,
        implemented: true,
        unit_templates: [15],
        short_name: 'Альт. табак',
        exp_date_required: false,
        short_man_date: false,
        vsd_required: false,
        can_order_group_codes: true,
        can_dropout: true,
        volume_required: false,
        weight_required: false,
        group_templates: [14],
        validators: [
          { '01': 14, 21: 7, 93: 4, len: 31 },
          { '01': 14, 21: 7, 8005: 6, 93: 4, len: 41 },
        ],
      },
    },
    {
      water: {
        id: 13,
        implemented: true,
        unit_templates: [16],
        short_name: 'Вода',
        exp_date_required: true,
        short_man_date: true,
        vsd_required: false,
        can_order_group_codes: true,
        can_dropout: true,
        volume_required: false,
        weight_required: false,
        group_templates: [16],
        validators: [{ '01': 14, 21: 13, 93: 4, len: 37 }],
      },
    },
    {
      beer: {
        id: 15,
        implemented: true,
        unit_templates: [18],
        short_name: 'Пиво',
        exp_date_required: true,
        short_man_date: true,
        vsd_required: false,
        can_order_group_codes: true,
        can_dropout: true,
        volume_required: true,
        weight_required: false,
        group_templates: [18],
        validators: [
          { '01': 14, 21: 7, 93: 4, len: 31 },
          { '01': 14, 21: 7, 93: 4, 3353: 6, len: 39 },
        ],
      },
    },
    {
      ncp: {
        id: 16,
        implemented: true,
        unit_templates: [22],
        short_name: 'Никотин. прод.',
        exp_date_required: false,
        short_man_date: false,
        vsd_required: false,
        can_order_group_codes: true,
        can_dropout: true,
        volume_required: false,
        weight_required: false,
        group_templates: [21],
        validators: [
          { '01': 14, 21: 7, 93: 4, len: 31 },
          { '01': 14, 21: 7, 8005: 6, 93: 4, len: 41 },
        ],
      },
    },
    {
      bio: {
        id: 17,
        implemented: true,
        unit_templates: [30, 23],
        short_name: 'БАД',
        exp_date_required: true,
        short_man_date: true,
        vsd_required: false,
        can_order_group_codes: true,
        can_dropout: true,
        volume_required: false,
        weight_required: false,
        group_templates: [30, 23],
        validators: [
          { '01': 14, 21: 13, 91: 4, 92: 44, len: 83 },
          { '01': 14, 21: 13, 93: 4, len: 37 },
        ],
      },
    },
    {
      antiseptic: {
        id: 19,
        implemented: true,
        unit_templates: [31, 25],
        short_name: 'Антисептики',
        exp_date_required: true,
        short_man_date: true,
        vsd_required: false,
        can_order_group_codes: true,
        can_dropout: true,
        volume_required: false,
        weight_required: false,
        group_templates: [31, 25],
        validators: [
          { '01': 14, 21: 13, 91: 4, 92: 44, len: 83 },
          { '01': 14, 21: 13, 93: 4, len: 37 },
        ],
      },
    },
    {
      petfood: {
        id: 20,
        implemented: true,
        unit_templates: [26, 41],
        short_name: 'Корма',
        exp_date_required: true,
        short_man_date: true,
        vsd_required: true,
        can_order_group_codes: true,
        can_dropout: false,
        volume_required: false,
        weight_required: true,
        group_templates: [26, 41],
        validators: [
          { '01': 14, 21: 6, 91: 4, 92: 44, len: 76 },
          { '01': 14, 21: 6, 93: 4, len: 30 },
        ],
      },
    },
    {
      seafood: {
        id: 21,
        implemented: true,
        unit_templates: [27, 38],
        short_name: 'Морепродукты',
        exp_date_required: true,
        short_man_date: true,
        vsd_required: true,
        can_order_group_codes: true,
        can_dropout: false,
        volume_required: false,
        weight_required: true,
        group_templates: [27, 38],
        validators: [
          { '01': 14, 21: 6, 91: 4, 92: 44, len: 76 },
          { '01': 14, 21: 6, 93: 4, len: 30 },
        ],
      },
    },
    {
      nabeer: {
        id: 22,
        implemented: true,
        unit_templates: [28],
        short_name: 'Б/а пиво',
        exp_date_required: true,
        short_man_date: true,
        vsd_required: false,
        can_order_group_codes: true,
        can_dropout: false,
        volume_required: true,
        weight_required: false,
        group_templates: [28],
        validators: [{ '01': 14, 21: 7, 93: 4, len: 31 }],
      },
    },
    {
      softdrinks: {
        id: 23,
        implemented: true,
        unit_templates: [29],
        short_name: 'Соки и б/а нап.',
        exp_date_required: true,
        short_man_date: true,
        vsd_required: false,
        can_order_group_codes: true,
        can_dropout: false,
        volume_required: false,
        weight_required: false,
        group_templates: [29],
        validators: [
          { '01': 14, 21: 13, 93: 4, len: 37 },
          { '01': 14, 21: 13, 17: 6 },
          { '01': 14, 21: 12, 17: 6 },
        ],
      },
    },
    {
      meat: {
        id: 25,
        implemented: true,
        unit_templates: [74, 32],
        short_name: 'Мясные изделия',
        exp_date_required: true,
        short_man_date: true,
        vsd_required: true,
        can_order_group_codes: true,
        can_dropout: true,
        volume_required: false,
        weight_required: true,
        group_templates: [74, 32],
        validators: [
          { '01': 14, 21: 6, 93: 4, len: 30 },
          { '01': 14, 21: 13, 91: 4, 92: 44, len: 83 },
        ],
      },
    },
    {
      vetpharma: {
        id: 26,
        implemented: true,
        unit_templates: [50],
        short_name: 'Вет. препараты',
        exp_date_required: true,
        short_man_date: true,
        vsd_required: false,
        can_order_group_codes: true,
        can_dropout: false,
        volume_required: false,
        weight_required: false,
        group_templates: [50],
        validators: [{ '01': 14, 21: 13, 91: 4, 92: 44, len: 83 }],
      },
    },
    {
      toys: {
        id: 27,
        implemented: true,
        unit_templates: [34, 59],
        short_name: 'Игрушки',
        exp_date_required: true,
        short_man_date: true,
        vsd_required: false,
        can_order_group_codes: true,
        can_dropout: false,
        volume_required: false,
        weight_required: false,
        group_templates: [34, 59],
        validators: [
          { '01': 14, 21: 13, 91: 4, 92: 44, len: 83 },
          { '01': 14, 21: 6, 93: 4, len: 30 },
        ],
      },
    },
    {
      radio: {
        id: 28,
        implemented: true,
        unit_templates: [36, 37],
        short_name: 'Радиоэлектроника',
        exp_date_required: false,
        short_man_date: true,
        vsd_required: false,
        can_order_group_codes: true,
        can_dropout: false,
        volume_required: false,
        weight_required: true,
        group_templates: [36, 37],
        validators: [
          { '01': 14, 21: 20, 91: 4, 92: 44, len: 90 },
          { '01': 14, 21: 20, 93: 4, len: 44 },
        ],
      },
    },
    {
      alcohol: {
        id: 11,
        implemented: false,
        unit_templates: [],
        short_name: 'Слабоалкогольные напитки',
        exp_date_required: true,
        short_man_date: true,
        vsd_required: false,
        can_order_group_codes: true,
        can_dropout: false,
        volume_required: false,
        weight_required: false,
        group_templates: [],
        validators: [],
      },
    },
    {
      furs: {
        id: 14,
        implemented: false,
        unit_templates: [],
        short_name: 'Товары из натурального меха',
        exp_date_required: true,
        short_man_date: true,
        vsd_required: false,
        can_order_group_codes: true,
        can_dropout: false,
        volume_required: false,
        weight_required: false,
        group_templates: [],
        validators: [],
      },
    },
    {
      electronics: {
        id: 6,
        implemented: false,
        unit_templates: [],
        short_name: 'Фотокамеры, фотовспышки',
        exp_date_required: true,
        short_man_date: true,
        vsd_required: false,
        can_order_group_codes: true,
        can_dropout: false,
        volume_required: false,
        weight_required: false,
        group_templates: [],
        validators: [],
      },
    },
    {
      pharmaraw: {
        id: 38,
        implemented: false,
        unit_templates: [],
        short_name: 'Фармацевтическое сырьё',
        exp_date_required: true,
        short_man_date: true,
        vsd_required: false,
        can_order_group_codes: true,
        can_dropout: false,
        volume_required: false,
        weight_required: false,
        group_templates: [],
        validators: [],
      },
    },
    {
      vegetableoil: {
        id: 33,
        implemented: true,
        unit_templates: [51, 40],
        short_name: 'Раст. масло',
        exp_date_required: true,
        short_man_date: true,
        vsd_required: false,
        can_order_group_codes: true,
        can_dropout: false,
        volume_required: false,
        weight_required: false,
        group_templates: [51, 40],
        validators: [
          { '01': 14, 21: 13, 93: 4, len: 37 },
          { '01': 14, 21: 13, 91: 4, 92: 44, len: 83 },
        ],
      },
    },
    {
      chemistry: {
        id: 35,
        implemented: true,
        unit_templates: [46, 47],
        short_name: 'Парфюм, косметика, химия',
        exp_date_required: true,
        short_man_date: true,
        vsd_required: false,
        can_order_group_codes: true,
        can_dropout: false,
        volume_required: false,
        weight_required: false,
        group_templates: [46, 47],
        validators: [
          { '01': 14, 21: 6, 91: 4, 92: 44, len: 76 },
          { '01': 14, 21: 6, 93: 4, len: 30 },
        ],
      },
    },
    {
      conserve: {
        id: 32,
        implemented: true,
        unit_templates: [48, 49],
        short_name: 'Консервы',
        exp_date_required: true,
        short_man_date: true,
        vsd_required: true,
        can_order_group_codes: true,
        can_dropout: false,
        volume_required: false,
        weight_required: false,
        group_templates: [48, 49],
        validators: [
          { '01': 14, 21: 6, 91: 4, 92: 44, len: 76 },
          { '01': 14, 21: 6, 93: 4, len: 30 },
        ],
      },
    },
    {
      grocery: {
        id: 37,
        implemented: true,
        unit_templates: [42, 43],
        short_name: 'Бакалейная продукция',
        exp_date_required: true,
        short_man_date: true,
        vsd_required: false,
        can_order_group_codes: true,
        can_dropout: false,
        volume_required: false,
        weight_required: false,
        group_templates: [42, 43],
        validators: [
          { '01': 14, 21: 13, 91: 4, 92: 44, len: 83 },
          { '01': 14, 21: 13, 93: 4, len: 37 },
        ],
      },
    },
    {
      construction: {
        id: 39,
        implemented: true,
        unit_templates: [54, 53],
        short_name: 'Строительные смеси',
        exp_date_required: true,
        short_man_date: true,
        vsd_required: false,
        can_order_group_codes: true,
        can_dropout: false,
        volume_required: false,
        weight_required: false,
        group_templates: [54, 53],
        validators: [
          { '01': 14, 21: 13, 91: 4, 92: 44, len: 83 },
          { '01': 14, 21: 13, 93: 4, len: 37 },
        ],
      },
    },
    {
      autofluids: {
        id: 43,
        implemented: true,
        unit_templates: [61, 60],
        short_name: 'Моторные масла',
        exp_date_required: true,
        short_man_date: true,
        vsd_required: false,
        can_order_group_codes: true,
        can_dropout: false,
        volume_required: false,
        weight_required: false,
        group_templates: [61, 60],
        validators: [
          { '01': 14, 21: 13, 91: 4, 92: 44, len: 83 },
          { '01': 14, 21: 13, 93: 4, len: 37 },
        ],
      },
    },
    {
      polymer: {
        id: 44,
        implemented: true,
        unit_templates: [65, 64],
        short_name: 'Полимерные трубы',
        exp_date_required: false,
        short_man_date: true,
        vsd_required: false,
        can_order_group_codes: true,
        can_dropout: true,
        volume_required: false,
        weight_required: false,
        group_templates: [65, 64],
        validators: [
          { '01': 14, 21: 6, 93: 4, len: 30 },
          { '01': 14, 21: 6, 91: 4, 92: 44, len: 76 },
        ],
      },
    },
    {
      sweets: {
        id: 45,
        implemented: true,
        unit_templates: [67, 66],
        short_name: 'Сладости',
        exp_date_required: true,
        short_man_date: true,
        vsd_required: true,
        can_order_group_codes: true,
        can_dropout: false,
        volume_required: false,
        weight_required: false,
        group_templates: [67, 66],
        validators: [
          { '01': 14, 21: 13, 91: 4, 92: 44, len: 83 },
          { '01': 14, 21: 6, 93: 4, len: 30 },
        ],
      },
    },
    {
      fire: {
        id: 40,
        implemented: true,
        unit_templates: [56, 55],
        short_name: 'Пиротехника и Пожаротушение',
        exp_date_required: true,
        short_man_date: true,
        vsd_required: false,
        can_order_group_codes: true,
        can_dropout: false,
        volume_required: false,
        weight_required: false,
        group_templates: [56, 55],
        validators: [
          { '01': 14, 21: 13, 91: 4, 92: 44, len: 83 },
          { '01': 14, 21: 6, 93: 4, len: 30 },
        ],
      },
    },
    {
      heater: {
        id: 41,
        implemented: true,
        unit_templates: [57, 58],
        short_name: 'Отопители',
        exp_date_required: false,
        short_man_date: true,
        vsd_required: false,
        can_order_group_codes: false,
        can_dropout: false,
        volume_required: false,
        weight_required: false,
        group_templates: [57, 58],
        validators: [
          { '01': 14, 21: 6, 91: 4, 92: 44, len: 76 },
          { '01': 14, 21: 6, 93: 4, len: 30 },
        ],
      },
    },
    {
      cableraw: {
        id: 42,
        implemented: true,
        unit_templates: [62, 63],
        short_name: 'Кабели',
        exp_date_required: false,
        short_man_date: true,
        vsd_required: false,
        can_order_group_codes: true,
        can_dropout: false,
        volume_required: false,
        weight_required: false,
        group_templates: [62, 63],
        validators: [
          { '01': 14, 21: 13, 91: 4, 92: 44, len: 83 },
          { '01': 14, 21: 13, 93: 4, len: 37 },
        ],
      },
    },
    {
      opticfiber: {
        id: 34,
        implemented: true,
        unit_templates: [44, 45],
        short_name: 'Оптоволокно',
        exp_date_required: false,
        short_man_date: true,
        vsd_required: false,
        can_order_group_codes: true,
        can_dropout: false,
        volume_required: false,
        weight_required: false,
        group_templates: [44, 45],
        validators: [
          { '01': 14, 21: 13, 91: 4, 92: 44, len: 83 },
          { '01': 14, 21: 13, 93: 4, len: 37 },
        ],
      },
    },
    {
      carparts: {
        id: 48,
        implemented: true,
        unit_templates: [68, 69],
        short_name: 'Автозапчасти',
        exp_date_required: false,
        short_man_date: true,
        vsd_required: false,
        can_order_group_codes: true,
        can_dropout: false,
        volume_required: false,
        weight_required: false,
        group_templates: [68, 69],
        validators: [
          { '01': 14, 21: 13, 91: 4, 92: 44, len: 83 },
          { '01': 14, 21: 6, 93: 4, len: 30 },
        ],
      },
    },
    {
      frozen: {
        id: 52,
        implemented: true,
        unit_templates: [84, 83],
        short_name: 'Полуфабрикаты',
        exp_date_required: true,
        short_man_date: true,
        vsd_required: true,
        can_order_group_codes: true,
        can_dropout: true,
        volume_required: false,
        weight_required: true,
        group_templates: [84, 83],
        validators: [
          { '01': 14, 21: 6, 93: 4, len: 30 },
          { '01': 14, 21: 13, 91: 4, 92: 44, len: 83 },
        ],
      },
    },
    {
      fertilizers: {
        id: 53,
        implemented: true,
        unit_templates: [82, 81],
        short_name: 'Удобрения',
        exp_date_required: false,
        short_man_date: true,
        vsd_required: false,
        can_order_group_codes: true,
        can_dropout: true,
        volume_required: false,
        weight_required: false,
        group_templates: [82, 81],
        validators: [
          { '01': 14, 21: 6, 93: 4, len: 30 },
          { '01': 14, 21: 13, 91: 4, 92: 44, len: 83 },
        ],
      },
    },
    {
      homeware: {
        id: 54,
        implemented: true,
        unit_templates: [78, 77],
        short_name: 'Товары для дома',
        exp_date_required: false,
        short_man_date: true,
        vsd_required: false,
        can_order_group_codes: true,
        can_dropout: true,
        volume_required: false,
        weight_required: false,
        group_templates: [78, 77],
        validators: [
          { '01': 14, 21: 6, 93: 4, len: 30 },
          { '01': 14, 21: 13, 91: 4, 92: 44, len: 83 },
        ],
      },
    },
    {
      NaN: {
        id: -1,
        implemented: false,
        unit_templates: [-1, -1],
        short_name: 'Не маркируется',
        exp_date_required: false,
        short_man_date: false,
        vsd_required: false,
        can_order_group_codes: false,
        can_dropout: false,
        volume_required: false,
        weight_required: false,
        group_templates: [],
        validators: [
          { '01': 14, 21: 6, 11: 6, 3103: 6, 99: 11, len: 53 },
          { '01': 14, '02': 14, 21: 6, 11: 6, 3103: 6, 99: 11, 37: 2, len: 73 },
        ],
      },
    },
  ];

  /**
   * Код считается GS1-подобным, если есть физический разделитель GS, хвост GS1 или FNC1.
   * Префикс 01+GTIN без GS (например, КИТУ с дефисом) — не маркировочный код.
   */
  isGs1Like = (rawCode, context = {}) => {
    if (!rawCode) return false;
    if (state.reg_x_tail.test(rawCode)) return true;
    if (this.hasFNC1(rawCode) || context.fnc1 === true) return true;
    return rawCode.includes(GS);
  };

  /**
   * Централизованная классификация отсканированного кода
   * @param {string} rawCode — полный код (all_dm)
   * @param {object} [context={}] — dbKind, task, fnc1
   */
  identifyCode = (rawCode, context = {}) => {
    if (!rawCode || rawCode.length === 0) {
      return {
        type: 'KITU',
        typeLabel: 'КИТУ',
        valid: null,
        confidence: 'fallback',
        structure: null,
        parsed: null,
        crptEligible: false,
        error: 'Пустой код',
      };
    }

    if (
      state_aggregation.reg_x_sscc18.test(rawCode) ||
      state_aggregation.reg_x_sscc20.test(rawCode)
    ) {
      return {
        type: 'SSCC',
        typeLabel: 'SSCC',
        valid: null,
        confidence: 'certain',
        structure: null,
        parsed: null,
        crptEligible: true,
        error: null,
      };
    }

    if (isEan13(rawCode)) {
      const checksumValid = validateEan13Checksum(rawCode);
      return {
        type: 'EAN13',
        typeLabel: 'EAN13',
        valid: checksumValid,
        confidence: 'certain',
        structure: null,
        parsed: null,
        crptEligible: false,
        error: checksumValid ? null : 'Неверная контрольная цифра EAN13',
      };
    }

    if (!this.isGs1Like(rawCode, context)) {
      return {
        type: 'KITU',
        typeLabel: 'КИТУ',
        valid: null,
        confidence: 'certain',
        structure: null,
        parsed: null,
        crptEligible: true,
        error: null,
      };
    }

    const structure = this.validateDm(rawCode);
    const parsed = structure.parsed;
    const task = context.task;

    if (task) {
      const productGtin = task.product?.gtin;
      const dim0Gtin = task.dimensions?.['0']?.gtin;
      const isKiguTask = dim0Gtin && /^0\d{13}/.test(dim0Gtin);
      const codeGtin = parsed?.gtin;

      if (isKiguTask && codeGtin && codeGtin === dim0Gtin) {
        return {
          type: 'KIGU',
          typeLabel: 'КИГУ',
          valid: structure.valid,
          confidence: 'certain',
          structure,
          parsed,
          crptEligible: true,
          error: structure.error,
        };
      }

      if (codeGtin && productGtin && codeGtin === productGtin) {
        return {
          type: 'DM',
          typeLabel: 'DataMatrix',
          valid: structure.valid,
          confidence: 'certain',
          structure,
          parsed,
          crptEligible: true,
          error: structure.error,
        };
      }
    }

    return {
      type: 'MARKING',
      typeLabel: 'DataMatrix / КИГУ',
      valid: structure.valid,
      confidence: task ? 'likely' : 'fallback',
      structure,
      parsed,
      crptEligible: true,
      error: structure.error,
    };
  };

  /**
   * Проверка наличия FNC1 в начале кода
   */
  hasFNC1 = dm => {
    if (!dm || dm.length === 0) return false;
    const firstChar = dm.charCodeAt(0);
    return FNC1_CODES.includes(firstChar) || state_scan_code.fnc1;
  };

  /**
   * Очистка кода от всех GS/FNC1 символов
   */
  removeFNC1 = dm => {
    return removeGS(dm);
  };

  /**
   * Парсинг структуры DataMatrix кода
   */
  parseDmStructure = dm => {
    const result = {
      fnc1: false,
      gtin: '',
      serial: '',
      exp_date: '',
      man_date: '',
      weight: '',
      weightGrams: null,
      volume: '',
      raw: dm,
      ai_map: {},
    };

    if (!dm) return result;

    // Проверяем FNC1 в начале
    if (this.hasFNC1(dm)) {
      result.fnc1 = true;
    }

    // Сохраняем исходную строку
    result.raw = dm;

    const parsedWeight = parseGs1Weight(dm);
    const dmWithoutWeight =
      parsedWeight.found && parsedWeight.valid
        ? String(dm)
            .split(GS)
            .filter(
              segment => segment !== `${parsedWeight.ai}${parsedWeight.rawN6}`,
            )
            .join(GS)
        : dm;

    // Удаляем все GS и FNC1 символы для парсинга
    const cleanDm = removeGS(dmWithoutWeight);

    // AI с фиксированной длиной (строковый ключ)
    const aiFixed = {
      '01': 14,
      11: 6,
      17: 6,
      8005: 6,
      91: 4,
      92: 44,
      93: 4,
    };

    // AI с переменной длиной (максимальная)
    const aiMaxLen = {
      21: 30,
      3353: 6,
      37: 4,
      414: 13,
      422: 25,
      7003: 30,
      99: 25,
    };

    // Все известные AI (для поиска следующего)
    const allKnownAI = [...Object.keys(aiFixed), ...Object.keys(aiMaxLen)];
    // Исключаем '01' из поиска границ, так как он уже распарсен
    const boundarySearchList = allKnownAI.filter(ai => ai !== '01');

    // Также удаляем ведущий FNC1 (символ 232 = è) если он есть
    let dmStr = cleanDm.replace(/^[\x1E\xE8]/, '');

    // Находим первый известный AI-тег и начинаем парсинг с него
    let firstAIPos = -1;
    for (const knownAI of allKnownAI) {
      const idx = dmStr.indexOf(knownAI);
      if (idx !== -1 && (firstAIPos === -1 || idx < firstAIPos)) {
        firstAIPos = idx;
      }
    }
    if (firstAIPos > 0) {
      dmStr = dmStr.substring(firstAIPos);
    }

    let pos = 0;

    while (pos < dmStr.length) {
      let ai = null;
      let aiLength = 0;

      // Сначала пробуем 4-значные AI (3103, 3353 и т.д.)
      if (pos + 4 <= dmStr.length) {
        const ai4 = dmStr.substring(pos, pos + 4);
        if (aiFixed[ai4] !== undefined || aiMaxLen[ai4] !== undefined) {
          ai = ai4;
          aiLength = aiFixed[ai4] || aiMaxLen[ai4];
        }
      }

      // Затем пробуем 2-значные AI
      if (!ai && pos + 2 <= dmStr.length) {
        const ai2 = dmStr.substring(pos, pos + 2);
        if (aiFixed[ai2] !== undefined || aiMaxLen[ai2] !== undefined) {
          ai = ai2;
          aiLength = aiFixed[ai2] || aiMaxLen[ai2];
        }
      }

      if (!ai) break;

      pos += ai.length;

      // Для AI с переменной длиной ищем следующий AI в строке
      if (aiMaxLen[ai] !== undefined && aiFixed[ai] === undefined) {
        let endPos = pos + aiLength; // максимум
        // Ищем любой известный AI в оставшейся строке, исключая '01'
        for (const knownAI of boundarySearchList) {
          const idx = dmStr.indexOf(knownAI, pos);
          if (idx > pos && idx < endPos) {
            endPos = idx;
          }
        }
        aiLength = endPos - pos;
      }

      // Ограничиваем длину оставшейся строкой
      if (pos + aiLength > dmStr.length) {
        aiLength = dmStr.length - pos;
      }

      if (aiLength <= 0) break;

      // Извлекаем значение AI
      const value = dmStr.substring(pos, pos + aiLength);
      result.ai_map[ai] = value;
      pos += aiLength;

      // Заполняем удобные поля
      if (ai === '01') result.gtin = value;
      if (ai === '21') result.serial = value;
      if (ai === '93' || ai === '17') result.exp_date = value;
      if (ai === '11') result.man_date = value;
      if (ai === '3353') result.volume = value;
    }

    if (parsedWeight.found && parsedWeight.valid) {
      result.ai_map[parsedWeight.ai] = parsedWeight.rawN6;
      result.weight = parsedWeight.rawN6;
      result.weightGrams = parsedWeight.grams;
    } else {
      for (let decimalPlaces = 0; decimalPlaces <= 5; decimalPlaces++) {
        delete result.ai_map[`310${decimalPlaces}`];
      }
    }

    return result;
  };

  /**
   * Валидация DataMatrix кода
   */
  validateDm = dm => {
    const defaultResult = {
      valid: false,
      group_name: 'Неизвестная товарная группа',
      group_id: -1,
      fnc1_present: false,
      error: null,
      parsed: null,
    };

    if (!dm || dm.length === 0) {
      return { ...defaultResult, error: 'Пустой код' };
    }

    const fnc1Present = this.hasFNC1(dm);
    // Удаляем все GS символы для парсинга AI
    const cleanDm = removeGS(dm);

    const parsed = this.parseDmStructure(dm);
    defaultResult.parsed = parsed;
    defaultResult.fnc1_present = fnc1Present;
    const parsedWeight = parseGs1Weight(dm);

    if (parsedWeight.found && !parsedWeight.valid) {
      return {
        ...defaultResult,
        error: `Некорректный вес GS1: ${parsedWeight.error}`,
      };
    }

    console.log('[DM DEBUG] raw:', dm, 'clean:', cleanDm, 'parsed:', parsed);

    const validationPasses =
      parsedWeight.found && parsedWeight.valid ? [true, false] : [false];

    for (const weightRulesOnly of validationPasses) {
      for (const groupObj of this.dm_group) {
        const groupKey = Object.keys(groupObj)[0];
        const group = groupObj[groupKey];

        if (!group.validators || group.validators.length === 0) {
          continue;
        }

        for (const validator of group.validators) {
          const hasWeightRule = Boolean(validator['3103'] || validator[3103]);
          if (hasWeightRule !== weightRulesOnly) {
            continue;
          }
          // Передаём ИСХОДНУЮ строку (с GS) для проверки длины
          const isValid = this.validateAgainstRule(
            dm,
            cleanDm,
            validator,
            parsed,
          );
          if (isValid) {
            console.log('[DM DEBUG] MATCH:', group.short_name);
            return {
              valid: true,
              group_name: group.short_name,
              group_id: group.id,
              fnc1_present: fnc1Present,
              error: null,
              parsed: parsed,
            };
          }
        }
      }
    }

    // Если не нашли группу и нет FNC1 - сообщаем об этом
    if (!fnc1Present) {
      return { ...defaultResult, error: 'Отсутствует FNC1' };
    }

    return defaultResult;
  };

  /**
   * Проверка кода против правила валидации
   * @param {string} rawDm - Исходная строка (с GS)
   * @param {string} cleanDm - Очищенная строка (без GS)
   * @param {object} validator - Правило валидации
   * @param {object} parsed - Распарсенная структура
   */
  validateAgainstRule = (rawDm, cleanDm, validator, parsed) => {
    const hasWeightVolumeInRule =
      validator['3103'] ||
      validator[3103] ||
      validator['3353'] ||
      validator[3353];

    // Базовая структура (01, 21, 93…) — без хвоста GS+3103/3353 после криптохвоста
    const cleanForLen = stripWeightVolumeSuffix(rawDm, cleanDm);

    // Длина: хвост GS+3103/3353 (второй GS) не входит в правила без веса/объёма
    if (validator.len) {
      if (hasWeightVolumeInRule) {
        // В legacy len каждый AI считается двухзначным; 310n/3353 длиннее на 2 символа.
        if (cleanDm.length !== validator.len + 2) {
          return false;
        }
      } else if (cleanForLen.length !== validator.len) {
        return false;
      }
    }

    // Если len не указан, проверяем только наличие обязательных полей (без проверки общей длины)
    let minLen = 0;
    for (const [key, value] of Object.entries(validator)) {
      if (
        key === 'len' ||
        key === '3103' ||
        key === 3103 ||
        key === '3353' ||
        key === 3353 ||
        key === '8005' ||
        key === 8005
      ) {
        continue;
      }
      minLen += value + 2;
    }
    if (!validator.len && cleanForLen.length < minLen) {
      return false;
    }

    // Проверяем GTIN (AI 01) - только строковый ключ
    const gtinLen = validator['01'];
    if (gtinLen) {
      if (!parsed.gtin || parsed.gtin.length !== gtinLen) {
        return false;
      }
    }

    // Проверяем GTIN для табака/никотина
    if (validator.gtin) {
      if (!parsed.gtin || parsed.gtin.length !== validator.gtin) {
        return false;
      }
    }

    // Проверяем серийный номер (AI 21) - поддержка строкового и числового ключа
    const serialLen = validator['21'] || validator[21];
    if (serialLen) {
      if (!parsed.serial || parsed.serial.length !== serialLen) {
        return false;
      }
    }

    // Проверяем срок годности (AI 93 или 17) - поддержка строкового и числового ключа
    const expLen = validator['93'] || validator[93];
    if (expLen) {
      if (!parsed.exp_date || parsed.exp_date.length !== expLen) {
        return false;
      }
    }

    // Проверяем срок годности AI 17
    const expLen17 = validator[17];
    if (expLen17) {
      if (!parsed.exp_date || parsed.exp_date.length !== expLen17) {
        return false;
      }
    }

    // Проверяем вес/объём (AI 3103, 3353) - поддержка строкового и числового ключа
    const weightLen = validator['3103'] || validator[3103];
    if (weightLen && (!parsed.weight || parsed.weight.length !== weightLen)) {
      return false;
    }
    const volumeLen = validator['3353'] || validator[3353];
    if (volumeLen) {
      if (!parsed.volume || parsed.volume.length !== volumeLen) {
        return false;
      }
    }

    const mrpLen = validator['8005'] || validator[8005];
    if (mrpLen) {
      if (!parsed.ai_map['8005'] || parsed.ai_map['8005'].length !== mrpLen) {
        return false;
      }
    }

    // Проверяем дополнительные AI - поддержка строкового и числового ключа
    const ai91Len = validator['91'] || validator[91];
    if (ai91Len && parsed.ai_map['91']) {
      if (parsed.ai_map['91'].length !== ai91Len) {
        return false;
      }
    }

    const ai92Len = validator['92'] || validator[92];
    if (ai92Len && parsed.ai_map['92']) {
      if (parsed.ai_map['92'].length !== ai92Len) {
        return false;
      }
    }

    const ai11Len = validator['11'] || validator[11];
    if (ai11Len && parsed.ai_map['11']) {
      if (parsed.ai_map['11'].length !== ai11Len) {
        return false;
      }
    }

    return true;
  };

  /**
   * Устаревший метод для обратной совместимости
   * @deprecated Используйте validateDm
   */
  checkGroupDm = dm => {
    const result = this.validateDm();
    return {
      dm: dm,
      fnc1: result.fnc1_present ? 'FNC1' : null,
      valid: result.valid,
      gtin: result.parsed?.gtin || '',
      tail: result.parsed?.raw?.replace(/^01\d{14}/, '') || '',
      group_name: result.group_name,
      group_id: result.group_id,
      error: result.error,
    };
  };
}

export default new structureDM();
