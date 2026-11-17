import { codeMatchesRow } from '../agregation/aggregationSearch.utils';

export const REJECT_REASONS = [
  { name: 'NOREAD', nameRu: 'Позицию не прочитали. Код пустой' },
  { name: 'EMPTYCONTENT', nameRu: 'Пустое вложение' },
  { name: 'BADCONTENT', nameRu: 'Брак в содержимом' },
  { name: 'INVALIDCONTENT', nameRu: 'Некорректные вложения' },
  {
    name: 'BAD_AGGR_CODE',
    nameRu:
      'Некорректный код агрегата. Код упаковки в шапке может быть пустым, состав при этом есть',
  },
  { name: 'DBERROR', nameRu: 'Не удалось записать агрегат' },
  { name: 'CULLED', nameRu: 'Код был отбракован' },
  { name: 'DUPLICATE', nameRu: 'Дубликат' },
  { name: 'WRONGTASK', nameRu: 'Код не этого задания' },
  { name: 'WRONGGTIN', nameRu: 'GTIN не по заданию' },
  { name: 'INCORRECTSTATUS', nameRu: 'Некорректный статус' },
  { name: 'CONTENTISUSED', nameRu: 'Код уже в другом агрегате' },
  { name: 'UNKNOWNINCONTENT', nameRu: 'В составе неизвестный код' },
  { name: 'AGGRTIMEOUT', nameRu: 'Таймаут сборки' },
  { name: 'WRONGSIZE', nameRu: 'Неверный размер' },
  { name: 'ASSEMBLYCONTROLMISMATCH', nameRu: 'Расхождение контроля сборки' },
];

export const getReasonLabel = reason => {
  const found = REJECT_REASONS.find(r => r.name === reason);
  return found?.nameRu ?? reason ?? '—';
};

/** Скрыть 01+GTIN(14)+21, показать ...серийник */
export const formatItemCodeShort = code => {
  if (code == null || code === '') {
    return 'нет кода';
  }
  return `...${code.slice(6, -1)}`;
  const str = String(code);
  const match = str.match(/^01\d{14}21(.+)$/);
  if (match) {
    console.log('!match', match);
    return `...${match[1]}`;
  }
  return str;
};

export const findItemIndexByScan = (items, scannedDm, allDm) => {
  const candidates = [scannedDm, allDm].filter(Boolean);
  for (let i = 0; i < items.length; i++) {
    const rowCode = items[i]?.code;
    if (rowCode == null || rowCode === '') {
      continue;
    }
    for (const candidate of candidates) {
      if (codeMatchesRow(candidate, rowCode)) {
        return i;
      }
    }
  }
  return -1;
};

export const rejectTabTitle = (reject, rejects) => {
  const label = getReasonLabel(reject.reason);
  const duplicateReasons =
    rejects.filter(r => r.reason === reject.reason).length > 1;
  if (duplicateReasons && reject.created_at) {
    const date = new Date(reject.created_at).toLocaleString('ru-RU', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
    return `${label} · ${date}`;
  }
  return label;
};

export const aggregateCodeLabel = reject => {
  if (reject?.aggregate_code) {
    return reject.aggregate_code;
  }
  if (reject?.preaggregate_code) {
    return reject.preaggregate_code;
  }
  return '—';
};

/** Количество позиций состава с непустым code (для «Состав X из Y»). */
export const countItemsWithCode = items =>
  (items ?? []).filter(it => it.code != null && it.code !== '').length;

/** Коды вложений для build_aggregate (без NOREAD). */
export const rejectBuildContentCodes = items =>
  (items ?? [])
    .filter(it => it.code != null && it.code !== '')
    .map(it => ({ dm: it.code }));

const hasParentValue = value =>
  value != null && value !== '' && value !== undefined;

/** Проблемная строка состава (красная подсветка, если ещё не check). */
export const isRejectItemProblem = item => {
  if (!item || item.check) {
    return false;
  }
  const status50 = item.status === 50 || item.live_status === 50;
  const hasParent = hasParentValue(item.live_parent_id);
  const missingCode = item.code == null || item.code === '';
  return status50 || hasParent || missingCode;
};
