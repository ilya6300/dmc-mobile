# TASK-006: Overlay UI v2 — техническое описание

## Обзор

Редизайн слоя представления `AutoTestOverlay` и точечные изменения test cases для корректного `index_scan`.

## Изменённые файлы

### UI (`components/service/autoTest/ui/`)

| Файл | Назначение |
|---|---|
| `AutoTestOverlay.jsx` | Главный overlay: toolbar, фильтры, Summary, группы |
| `components/SummaryCard.jsx` | Сводка + progress bar |
| `components/TestCard.jsx` | Карточка шага |
| `components/CounterTable.jsx` | Таблица Expected/UI/DB |
| `components/ErrorDetailCard.jsx` | Раскрываемая ошибка |
| `components/CollapsibleSection.jsx` | Сворачиваемая группа test case |
| `utils/stepPresentation.js` | Парсинг assert, группировка, форматирование |
| `utils/copyText.js` | Share API для копирования |

### Test cases

| Файл | Изменение |
|---|---|
| `cases/dmInfoTestCase.js` | `resetIndexScan()` после завершения run |
| `cases/serializationDbNoAggTestCase.js` | Убран `resetIndexScan` из подготовки |
| `cases/serializationDbLvl0AggTestCase.js` | Убран `resetIndexScan` из подготовки |

### Тесты

- `__tests__/stepPresentation.test.js` — парсинг и группировка
- `__tests__/dmInfoTestCase.test.js` — mock `resetIndexScan`

## Не изменялись

- `autoTestStore.js`, `autoTestRunner.js`, `reportManager.js` (по ограничениям PLAN)

## Парсинг счётчиков

`stepPresentation.js` извлекает пары из текста assert:

```
label: ожидалось "X", получено "Y"
```

Для DM: `count_verification` (UI) и `checkCountDM.verified` (DB).
Для level 0: `structure_list_aggregation[0].verified` и `checkCountAggr.verified`.

## index_scan логика

```
DMInfo run → incrementIndexScan × N → resetIndexScan() at end
Serialization #1 → uses index 0..k
Serialization #2 → continues from k+1 (no reset)
Runner without DMInfo → resetIndexScan at start (existing)
```

## Копирование

Используется `Share.share({ message })` — на устройстве пользователь выбирает «Копировать» в share sheet. Отдельный clipboard-пакет не добавлен.
