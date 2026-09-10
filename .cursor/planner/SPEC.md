# SPEC.md — TASK-003: Централизованная классификация кодов и панель структуры

**Задача:** TASK-003  
**План:** `code-structure-validation`  
**Исполнитель:** React Native Developer  
**Экран:** только «Информация по коду» (`DMInfo.jsx`)  
**Статус:** готово к разработке

---

## 1. Обзор решения

Цель — единая точка классификации отсканированного кода (DataMatrix, КИГУ, КИТУ, SSCC) на экране «Информация по коду», с одним запросом в ЦРПТ на скан и неблокирующей нижней панелью `CheckStructureDM`.

### Ключевые архитектурные решения (утверждены)

| Решение | Поведение |
|---|---|
| Код отсутствует в БД | **Не** вызывать `getAllTasks` / поиск задания. GS1-подобный код без контекста задания → тип `MARKING`, подпись «DataMatrix / КИГУ», **не** «КИТУ». |
| Контекст задания | `getTask(taskid)` **только** если `dmInfo` вернул `taskid` (штучный КМ) или после `createListAgrehate` для агрегата (`state_aggregation.tasks`). |
| Различение DM / КИГУ | Сопоставление GTIN из кода с `task.product.gtin` (DM) и `task.dimensions['0'].gtin` при `/^0\d{13}/` (КИГУ). |
| Хранение состояния | Результат `identifyCode` и статус ЦРПТ хранятся в `state.structureDm`. UI только отображает, не инициирует повторные запросы. |
| SSCC | 18/20 цифр — без GS1-валидации, без ЦРПТ. |
| КИТУ | Любой код, **не** SSCC и **не** GS1-подобный. Без `validateDm`, без ЦРПТ. |
| `group_name` | **Не** использовать как источник типа кода. Отдельные валидаторы КИГУ **не** создавать. |

### Поток данных (высокий уровень)

```
scaningCode → requestDm
  → dmInfo / getAggregationID (как сейчас)
  → getTask (только при taskid / агрегате)
  → identifyCode(all_dm, context)
  → getCrptStatus (один раз, если crptEligible)
  → setParametersStructureDM (атомарно)
  → ResultComponent / ResultAggregate (читают structureDm.crpt)
  → CheckStructureDM (читает structureDm, панель в ConteinerApp)
```

`scaningCode` **не менять** — только нормализация (`dm`, `all_dm`, `fnc1`).

---

## 2. Интерфейс `identifyCode`

### Расположение

`components/service/state/state_structure_dm.js` — рядом с `parseDmStructure` / `validateDm`.

### Сигнатура

```javascript
/**
 * @param {string} rawCode — полный отсканированный код (all_dm, с хвостом GS/crypto)
 * @param {IdentifyContext} [context={}]
 * @returns {IdentifyCodeResult}
 */
identifyCode(rawCode, context = {})
```

### `IdentifyContext`

```typescript
interface IdentifyContext {
  /** Результат поиска в БД */
  dbKind: 'unit' | 'aggregate' | 'missing' | null;
  /** Объект задания из getTask (product, dimensions) или null */
  task: TaskObject | null;
  /** Флаг FNC1 из scaningCode (dm_id.fnc1) */
  fnc1?: boolean;
}
```

### `IdentifyCodeResult`

```typescript
type CodeType = 'DM' | 'KIGU' | 'SSCC' | 'KITU' | 'MARKING';

interface IdentifyCodeResult {
  /** Машинный тип */
  type: CodeType;
  /** Человекочитаемая подпись для UI */
  typeLabel: 'DataMatrix' | 'КИГУ' | 'КИТУ' | 'SSCC' | 'DataMatrix / КИГУ';
  /** true/false для маркировочных типов; null для SSCC/КИТУ */
  valid: boolean | null;
  /** Насколько уверена классификация */
  confidence: 'certain' | 'likely' | 'fallback';
  /** Полный результат validateDm; null для SSCC/КИТУ */
  structure: ValidationResult | null;
  /** Распарсенная структура (дублирует structure.parsed для удобства UI) */
  parsed: ParsedDM | null;
  /** Нужен ли запрос в ЦРПТ */
  crptEligible: boolean;
  /** Текст ошибки validateDm или null */
  error: string | null;
}
```

### Таблица `type` → поля

| type | typeLabel | valid | crptEligible | structure |
|---|---|---|---|---|
| `DM` | DataMatrix | `structure.valid` | `true` | `validateDm(rawCode)` |
| `KIGU` | КИГУ | `structure.valid` | `true` | `validateDm(rawCode)` |
| `MARKING` | DataMatrix / КИГУ | `structure.valid` | `true` | `validateDm(rawCode)` |
| `SSCC` | SSCC | `null` | `false` | `null` |
| `KITU` | КИТУ | `null` | `false` | `null` |

### Вспомогательный метод `isGs1Like(rawCode)`

Приватный хелпер в том же классе. Код считается GS1-подобным, если **хотя бы одно**:

1. `state.reg_x_tail.test(rawCode)` — хвост `\x1D93`, `\x1D91`, `\x1D92`, `\x1D3103`, `\x1D8005`
2. `this.hasFNC1(rawCode)` или `context.fnc1 === true`
3. После `removeGS(rawCode)` строка начинается с `01` + 14 цифр GTIN
4. `parseDmStructure(rawCode).gtin` непустой

### Алгоритм `identifyCode` (дерево решений)

```
1. Пустой rawCode → type не определяется; вернуть error: 'Пустой код', crptEligible: false

2. SSCC (ПЕРВЫМ, до GS1):
   state_aggregation.reg_x_sscc18.test(rawCode) || reg_x_sscc20.test(rawCode)
   → SSCC, confidence: 'certain'

3. НЕ isGs1Like(rawCode):
   → KITU, confidence: 'certain'

4. GS1-подобный код:
   structure = validateDm(rawCode)   // существующий метод, не дублировать
   parsed = structure.parsed

5. Если context.task !== null:
   productGtin = task.product?.gtin
   dim0Gtin = task.dimensions?.['0']?.gtin
   isKiguTask = dim0Gtin && /^0\d{13}/.test(dim0Gtin)
   codeGtin = parsed?.gtin

   5a. isKiguTask && codeGtin && codeGtin === dim0Gtin
       → KIGU, confidence: 'certain'

   5b. codeGtin && productGtin && codeGtin === productGtin
       → DM, confidence: 'certain'

6. Иначе (нет task, или GTIN не совпал ни с product, ни с dimensions['0']):
   → MARKING, confidence: task ? 'likely' : 'fallback'
```

**Запрещено:**

- Вызывать `getAllTasks` внутри `identifyCode`
- Использовать `structure.group_name` для определения типа
- Создавать `kigu_validators` или отдельный парсер КИГУ
- Классифицировать GS1 без задания как `KITU`

### Импорты

Для SSCC-регексов использовать существующие константы из `state_aggregation.jsx`:

```javascript
import state_aggregation from './state_aggregation';
// reg_x_sscc18, reg_x_sscc20
```

Для `reg_x_tail` — `state.reg_x_tail` из `state.jsx`.

---

## 3. Расширенная структура `structureDm`

### Файл

`components/service/state/state.jsx`

### Целевое состояние

```typescript
interface StructureDmState {
  /** Полный код all_dm (с хвостом) */
  dm: string | null;
  /** Панель CheckStructureDM открыта */
  flag: boolean;
  /** Результат identifyCode; null до первого скана */
  identifyResult: IdentifyCodeResult | null;
  /** Состояние запроса ЦРПТ для текущего скана */
  crpt: {
    eligible: boolean;
    loading: boolean;
    status: string;
    error: string | null;
  };
}
```

### Методы

- `setParametersStructureDM(payload)` — атомарное обновление
- `resetStructureDm()` — полный сброс
- Legacy `(dm, flag)` → делегировать в `resetStructureDm` при `(null, false)`
- Закрытие панели: только `flag: false`, без очистки данных

---

## 4. Последовательность `requestDm` (flow)

См. полный псевдокод в §4 SPEC — `finalizeStructureAndCrpt` вызывается для всех трёх сценариев (unit / aggregate / missing).

### Удалить из текущего `DMInfo.jsx`

1. Строка 170: `state.setParametersStructureDM(null, false)` в ветке агрегата
2. Ранний `return` до блока классификации
3. Orphan-вызов `setParametersStructureDM` в конце

---

## 5. Изменения по файлам

| Файл | Действие |
|---|---|
| `state_structure_dm.js` | `identifyCode`, `isGs1Like` |
| `state.jsx` | расширить `structureDm`, `resetStructureDm` |
| `DMInfo.jsx` | `finalizeStructureAndCrpt`, рефакторинг flow |
| `LoaderBlueRow.jsx` | presentational, читает `crpt` prop |
| `ResultComponent.jsx` | `LoaderBlueRow` из `structureDm.crpt` |
| `ResultAggregate.jsx` | аналогично |
| `CheckStructureDM.jsx` | 4 основные строки, чтение из store |
| `ModalUI_v1.jsx` | `pointerEvents` — не блокировать касания |
| `ConteinerApp.jsx` | раскомментировать монтирование |
| `App.jsx` | `resetStructureDm()` |

---

## 6. UI / Design

### Scope

- `CheckStructureDM.jsx` — нижняя панель структуры кода
- `ModalUI_v1.jsx` — bottom sheet, режим «не блокировать касания» (`blocking={false}`)
- `LoaderBlueRow.jsx` — только отображение ЦРПТ из store
- `ResultComponent.jsx`, `ResultAggregate.jsx` — передача `structureDm.crpt`
- `ConteinerApp.jsx` — монтирование `CheckStructureDM`

### 4 основные строки

| # | Label | Value | Цвет |
|---|-------|-------|------|
| 1 | Код: | `state.structureDm.dm` | `numberOfLines={3}`, ellipsis |
| 2 | Тип кода: | `identifyResult.typeLabel` | `whiteBack` |
| 3 | Валиден: | Да / Нет / — не применяется | `tasksGreen` / `error` / muted |
| 4 | Статус в ЦРПТ: | `<LoaderBlueRow crpt={...} showLabel={false} />` | см. LoaderBlueRow |

Вторичные (только DM/KIGU/MARKING): FNC1, GTIN.

### ModalUI_v1 — проп `blocking`

- `blocking={true}` (default) — без изменений
- `blocking={false}` для CheckStructureDM: `rootOverlay` `pointerEvents="box-none"`, не рендерить `overlayBackground`

### LoaderBlueRow — presentational

Пропсы: `crpt: { eligible, loading, status, error }`, `showLabel?: boolean`.
Удалить API-вызовы из компонента.

### Чек-лист ручной проверки

- Скролл результата и «Закрыть» доступны при открытой панели
- SSCC/КИТУ: «— не применяется» для Валиден и ЦРПТ
- Одинаковое состояние ЦРПТ в результате и панели

---

## 7. Риски

| Риск | Вероятность | Митигация |
|---|---|---|
| Race condition — второй скан до завершения ЦРПТ | Средняя | Проверять `structureDm.dm === dm_id.all_dm` после await |
| Aggregate early return — регрессия | Высокая | Fall-through к `finalizeStructureAndCrpt` |
| Legacy `setParametersStructureDM(dm, flag)` | Средняя | Wrapper совместимости |

---

## 8. Критерии приёмки

- SSCC 18/20 → без ЦРПТ
- KITU → без ЦРПТ
- GS1 без task → MARKING, не KITU
- Один `getCrptStatus` на скан для eligible
- Панель не блокирует скролл результата
- 4 основные строки в CheckStructureDM

---

## 9. Документация

- @docs `.cursor/planner/PLAN.md`
- @docs `components/service/state/state_structure_dm.js`
- @docs `components/service/state/state_aggregation.jsx`
- @docs `components/scanning/DMInfo.jsx`
- @docs `components/service/api/crpt.api.jsx`
- @docs `style/var_style.js`

---

## 10. Порядок реализации

1. `identifyCode` + `isGs1Like`
2. Расширение `structureDm`
3. `finalizeStructureAndCrpt` + `requestDm`
4. `LoaderBlueRow`, `ResultComponent`, `ResultAggregate`
5. `CheckStructureDM`
6. `ModalUI_v1`, `ConteinerApp`, `App.jsx`
