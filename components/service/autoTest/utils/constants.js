export const GS1_SEPARATOR = '\x1D';
export const ROUTE_DM_INFO = 'info';
export const ROUTE_TASKS = 'tasks';
export const SCAN_HANDLER_DM_INFO = 'dm-info';
export const SCAN_HANDLER_TASK_START = 'task-start';
export const SCAN_HANDLER_SERIALIZATION = 'serialization';
export const SCAN_INTERVAL_MS = 2000;
export const SCAN_COUNT_DEFAULT = 3;
export const SERIALIZATION_SCAN_COUNT = 5;
export const SERIALIZATION_SCAN_INTERVAL_MS = 800;
export const SERIALIZATION_LVL0_AGG_TARGET = 2;

export const TEST_CASE_OPTIONS = [
  { id: 'dm-info', label: 'Информация по коду', implemented: true },
  {
    id: 'serialization-db-no-agg',
    label: 'Сериализация (без агрегации)',
    implemented: true,
  },
  {
    id: 'serialization-db-lvl0-agg',
    label: 'Сериализация (агр. 0 ур.)',
    implemented: true,
  },
  { id: 'aggregation', label: 'Агрегация', implemented: false },
  { id: 'sets', label: 'Наборы', implemented: false },
  { id: 'defect', label: 'Отбраковка', implemented: false },
  { id: 'reprint', label: 'Повторная печать', implemented: false },
  { id: 'attachment-print', label: 'Печать вложений', implemented: false },
  { id: 'settings', label: 'Настройки', implemented: false },
  { id: 'logging', label: 'Логирование', implemented: false },
  { id: 'network-diag', label: 'Диагностика сети', implemented: false },
  { id: 'exchange-1c', label: 'Обмен с 1С', implemented: false },
];
export const DM_LIST_SIZE = 6000;
export const DEFECT_STATUSES = [50, 70, 75];
