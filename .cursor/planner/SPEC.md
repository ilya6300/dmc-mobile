# SPEC.md — параллельная сборка в «Сбор агрегата» (TASK-009)

**План:** `.cursor/planner/PLAN.md`  
**Задача:** TASK-009  
**Статус:** IN_DEVELOPMENT

---

## Обзор

Режим `type_aggretion === 'new'`: после всех gate-проверок при старте показать выбор целевого уровня сборки (если есть L+1). При выборе L+1 — параллельная логика как в Serialization (group → print/next → groupParent → parent print).

**Запрещено:** использовать `aggregationActive.yes` в логике/UI `new`.

---

## Стор `state_aggregation.jsx`

| Поле | Тип | Назначение |
|------|-----|------------|
| `aggregationBuildTargetLevel` | `number \| null` | Целевой уровень: `L` или `L+1` |
| `aggregationBuildActiveLvl` | `number` | Активный уровень для печати/next (аналог `aggregationActive.activeLvl` только для `new`) |

Методы:

- `setAggregationBuildTargetLevel(level)` — action
- `resetAggregationBuildMode()` — `aggregationBuildTargetLevel = null`, `aggregationBuildActiveLvl = 0`, `clearGroupAggregationParent()`
- `isParallelBuildForNew()` — `type_aggretion === 'new' && aggregationBuildTargetLevel === aggregationCollection.level + 1`

`addDMGroupParent`: для `new` + parallel — `control_print_aggregation` при `lvl === aggregationCollection.level + 1` (не только `lvl === 1`).

`nextAggregation`: после parent на `new` + parallel — сброс `aggregationBuildActiveLvl` на `aggregationCollection.level` (аналог serialization 1094–1104).

---

## `QueryAggregationLevelChoice.jsx` (новый)

Пропсы: `currentLevel`, `onSelect(targetLevel)`, `onCancel` (опционально).

Две кнопки: `structure_list_aggregation[currentLevel].name`, `structure_list_aggregation[currentLevel+1].name`.

Текст: выбор упаковки / уровня для сборки.

---

## `AgregationStart.jsx`

1. После успешного `checkResultCodeAggregate` для `new` — не вызывать `setAgregationNew(true)` сразу.
2. `finalizeOpenNewAggregation()`: если `hasNextLevel` → `setShowLevelChoice(true)`; иначе `applyBuildTargetLevel(L)` и открыть работу.
3. `allow6080` для `new` → `finalizeOpenNewAggregation()` вместо `setAgregationNew(true)`.
4. `applyBuildTargetLevel(target)`: `setAggregationBuildTargetLevel`, `aggregationBuildActiveLvl = L`, если `target === L` → `clearGroupAggregationParent()`.
5. Рендер `QueryAggregationLevelChoice` поверх стартового экрана когда `showLevelChoice`.

`ListTaskAggregation`: вместо прямого `setAgregationNew(true)` — колбэк `onBeginAggregationReady` из родителя → тот же `finalizeOpenNewAggregation`.

---

## `Agregation.jsx`

При `isParallelBuildForNew()`:

- UI: счётчик `groupParent` / size L+1, кнопка «Собрать» для parent (как Serialization).
- При `aggregation_counter === size` (auto): `completeAggrigateParallel()` без NoCompectCheck.
- Ручная «Собрать»: существующий NoCompectCheck → print chain.
- `nextAggregationFunc` / `completePrinting` — использовать `aggregationBuildActiveLvl`.

---

## Файлы

| Файл | Действие |
|------|----------|
| `components/agregation/QueryAggregationLevelChoice.jsx` | создать |
| `components/agregation/aggregationBuild.utils.js` | helper `hasNextAggregationLevel`, `isParallelBuildForNew` (тестируемый) |
| `components/agregation/AgregationStart.jsx` | порядок модалей, level choice |
| `components/agregation/ListTaskAggregation.jsx` | колбэк финализации |
| `components/agregation/Agregation.jsx` | parallel UI + logic |
| `components/service/state/state_aggregation.jsx` | поля, методы, ветки next/addDMGroupParent |
