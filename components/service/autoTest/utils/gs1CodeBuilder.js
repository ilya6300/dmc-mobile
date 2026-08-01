import { GS1_SEPARATOR } from './constants';

export const buildDmTail = item => {
  if (item.dm_tail) {
    return item.dm_tail;
  }
  if (item.dm_93) {
    return item.dm_93;
  }
  if (item.dm_91 && item.dm_92) {
    return `${item.dm_91}${GS1_SEPARATOR}${item.dm_92}`;
  }
  return '';
};

export const buildDmCode = item => {
  const tail = buildDmTail(item);
  return tail ? `${item.dm}${GS1_SEPARATOR}${tail}` : item.dm;
};

export const mapDmListItem = item => ({
  code: buildDmCode(item),
  status: item.status,
  aggregate: false,
  scandate: item.scandate ?? null,
  emission_date: item.emission_date ?? null,
});
