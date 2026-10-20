# SPEC.md — цепочка родительских агрегатов в AggrResultStructura (TASK-015)

**Статус:** DONE (TASK-015)

**План:** `.cursor/planner/PLAN.md` (Approved)

**Исполнитель:** React Native Developer  
**Тесты:** React Native Test Writer  
**UI Designer:** готово (раздел ниже)

## Цель

В блоке результата сканирования (`ResultComponent` / `ResultAggregate` → `AggrResultStructura`) показывать **полную цепочку предков** (не ограничиваясь двумя уровнями), с данными `GET aggregate/unit_id` (`apiRequest.getAggregationID`), и выводить предков **таблицей** по UI-спеке.

Заменить костыль `checkParent` (`parentAggregate` / `parentAggregateTwo`) на **итеративный обход** `parent_id` с защитой от циклов.

## Scope

### In scope

- Старт с `result.aggregate` (непустая строка, не «Не в агрегате»); обход по `parent_id` до `null`.
- Массив строк `{ level, code, number_in_task, weight, status }` (`code` = `unit_id`; `status` — текст из `status_dm_info` + fallback).
- Таблица: **только предки**, порядок **ближайший → корень**.
- Сохранить блок «Код», `structureZero` + линия, `result.aggregate` / «Не в агрегате».
- `fetchParentChain` + `visited: Set` (как `updateWeightAggr`).
- `useEffect` с cleanup и зависимостью `[result?.aggregate]`.
- Unit-тесты utils.

### Out of scope

- API/DTO/backend; рефакторинг `DMInfo`, сборки, печати, `updateWeightAggr`.
- TASK-012 / TASK-013 / TASK-014.
- Изменения `ResultComponent` / `ResultAggregate` (кроме косвенного роста высоты блока).

## Алгоритм

1. Пустой aggregate / «Не в агрегате» → `parentChain = []`, без запросов.
2. `startNode = await getAggregationID(result.aggregate)`; при отсутствии — пустая цепочка.
3. `currentId = getNextParentId(startNode)`; цикл:
   - `visited.has(currentId)` → break;
   - `node = await getAggregationID(currentId)`; нет `node?.unit_id` → break;
   - push `mapNodeToRow(node)`;
   - `currentId = getNextParentId(node)`.

`getNextParentId`: `parent_id` не `null`, `''`, `undefined`.

`mapAggregationStatus`: `status_dm_info.find(s => s.status === statusCode)`; fallback `Статус ${statusCode}`.

## Файлы

| Файл | Действие |
|------|----------|
| `components/scanning/parentChainUtils.js` | Создать |
| `components/scanning/parentChainUtils.test.js` | Создать |
| `components/scanning/ParentAggregateChainTable.jsx` | Создать |
| `components/scanning/AggrResultStructura.jsx` | Изменить |

**Не менять:** `api.request.jsx`, `DMInfo.jsx`, `state_aggregation.jsx` (по умолчанию).

## UI / Design

### Решение

- Сохранить `borderContainer`, «Код», `structureZero` + `line_structure` (тема).
- Убрать `structureTwo` / `structureThree`; таблица **ниже** `structureZero` (`marginTop` ~8–10).
- Подпись «Родительские агрегаты:» — опционально.

### Видимость

- Таблица только при `parentChain.length > 0`.
- До загрузки — без пустой таблицы; ошибки — таблица скрыта, верхний блок без деградации.
- Не дублировать `result.aggregate` в таблице.

### Таблица

Колонки: **Ур.** | **Код** | **№** | **Вес** | **Статус**

- Горизонтальный `ScrollView` при узком экране (`minWidth` ~520 или `wDisplay < 380`).
- Код: `numberOfLines={1}`, `ellipsizeMode="tail"`.
- Статус: до 2 строк; цвета как `DMInfo` (≥30 и ≠50 → `tasksGreen`; 50, 70, 75 → `error`).
- Вес: `weight/1000` с 3 знаками, `ru-RU`, точка; `0` → `0,000`; нет данных → `—`.
- №: `—` если `null`.

Flex (без H-scroll): Ур. 0.7 | Код 2.2 | № 0.8 | Вес 1 | Статус 1.5.

`imagestructure`: высота ~18–22, `resizeMode: 'contain'`.

### Риски

- `ResultComponent` оборачивает `AggrResultStructura` в `MyText` — не менять в этой задаче.
- Без вложенного вертикального `ScrollView` внутри таблицы.

## Критерии приёмки

- [ ] Глубина цепочки не ограничена двумя уровнями.
- [ ] Порядок ближайший предок → корень; только предки в таблице.
- [ ] Нет `checkParent` / `parentAggregate` / `parentAggregateTwo`.
- [ ] `useEffect` + cleanup; зависимость от `result.aggregate`.
- [ ] Unit-тесты `fetchParentChain` (цикл visited, обрыв API).
- [ ] UI по разделу выше; тёмная тема.

## Документация

- @docs `.cursor/planner/PLAN.md`, `AggrResultStructura.jsx`, `DMInfo.jsx`, `state_status.jsx`, `api.request.jsx`, `RenderMeasureUnit.jsx`
