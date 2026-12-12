# Задачи DMC Mobile

> **Только Orchestrator** изменяет этот файл и статусы задач.

## Чекпоинты TASK-020 — стабильность рамок массовой камеры

- [x] Требования пользователя согласованы в диалоге
- [x] Задача создана
- [x] Архитектура готова (`SPEC.md`)
- [x] UI-спека готова (visual design заморожен)
- [x] Разработка завершена
- [x] Тесты написаны
- [x] Review пройден (cycle 1, APPROVED)
- [x] Документация оценена (отдельное обновление не требуется)

## Чекпоинты плана (PLAN.md — Поиск агрегата, TASK-017)

- [x] План согласован
- [x] Задачи созданы / обновлены (TASK-017)
- [x] Архитектура готова (`SPEC.md`)
- [x] UI-спека готова
- [x] Разработка завершена
- [x] Тесты написаны
- [x] Review пройден (self, cycle 1)
- [ ] Документация обновлена (не требуется)

## Активные задачи

### TASK-026: Экран «Информация по коду» — отображение агрегата (в т.ч. 0-го уровня и EAN-128)

- **Статус:** DONE (см. `DONE.md`)
- **Приоритет:** High
- **Зависимости:** нет
- **План:** утверждённый баг-репорт / требования из диалога (без изменения существующего `.cursor/planner/PLAN.md`)
- **Описание и критерии готовности:**
  1. Исправить вызов/сигнатуру `buildAggregateBarcode`: в `components/scanning/DMInfo.jsx` передаётся `(dm_id, aggregatInfo)`, а в `components/scanning/dmInfoDetailHelpers.js` функция принимает `(aggregatInfo)`. После исправления в `ResultAggregate` / `AggrResultStructura` корректно заполняются «Код:», «Статус агрегата:», `aggregate` (`parent_id`), `parent_item_no`, `parent_layer_no`, `weight`, `unit`, и загружается структура/цепочка родителей.
  2. Исправить приоритет логических операторов в `components/scanning/AggrResultStructura.jsx` (строка 81): `{result.aggregate === null || result.aggregate === '' || result.aggregate === 'Не в агрегате' && (` → корректно сгруппировать условие `(result.aggregate === null || result.aggregate === '' || result.aggregate === 'Не в агрегате')`, чтобы для агрегата 0-го уровня вложения (без `parent_id`) отображался блок «Не в агрегате» без рендера сырого `true` и при `undefined` не ломался рендер.
  3. Проверить и при необходимости исправить смежные места при сканировании EAN-128, схожего по структуре с GS1 (`components/service/state/state_scan_code.jsx`, `components/service/state/state_structure_dm.js` / `identifyCode`, `finalizeStructureAndCrpt` в `DMInfo.jsx`), если агрегат найден в таблице `aggregate` (корректная классификация `dbKind: 'aggregate'`, отсутствие ложных ошибок структуры/ЦРПТ и сохранение карточки).
- **Scope:**
  - **Входит:** `components/scanning/DMInfo.jsx` (`buildAggregateBarcode`, `finalizeStructureAndCrpt`), `components/scanning/dmInfoDetailHelpers.js` (`buildAggregateBarcode`), `components/scanning/AggrResultStructura.jsx` (условие блока «Не в агрегате»), проверка/минимальная правка смежной обработки EAN-128 при найденном агрегате в `components/service/state/state_scan_code.jsx` и `components/service/state/state_structure_dm.js` (`identifyCode`), unit-тесты для затронутых хелперов/сценариев.
  - **НЕ входит / запрещено:** менять дизайн/вёрстку `ResultAggregate.jsx`, `ResultComponent.jsx`, `ParentAggregateChainTable.jsx` и `CheckStructureDM.jsx` вне исправления бага; менять логику штучных КМ (`buildUnitBarcodeFromDmRecord`), цепочки предков (`fetchParentChain`) и другие экраны (агрегация, отбраковка, списание, печать); менять существующие API-контракты.
- **Документация:** @docs `components/scanning/DMInfo.jsx`, @docs `components/scanning/dmInfoDetailHelpers.js`, @docs `components/scanning/AggrResultStructura.jsx`, @docs `components/scanning/ResultAggregate.jsx`, @docs `components/service/state/state_structure_dm.js`, @docs `components/service/state/state_scan_code.jsx`, @docs `components/service/state/state_aggregation.jsx`, @docs `components/scanning/parentChainUtils.js`, @web https://reactnative.dev/docs/getting-started, @web https://mobx.js.org/README.html, @web https://jestjs.io/docs/getting-started
- **Чекпоинты:** [x] План (утверждён в диалоге) | [x] Архитектура (`SPEC.md`) | [x] UI-спека (не требуется) | [x] Разработка | [x] Тесты | [x] Review (cycle 1, APPROVED) | [x] Документация (не требуется)
- **Циклы Developer → Test Writer → Reviewer:** 1/5

### TASK-025: Печать — вес агрегата (float kg↔g)

- **Статус:** REVIEW_APPROVED
- **Приоритет:** High
- **План:** баг-репорт пользователя (15830 г → 15.83 / ошибка печати)
- **Scope:** `state_variable.jsx`, `state_variable_new.js` — `resolveWeightGrams`, без round-trip `÷1000`→`×1000`. Тест 15830.
- **Документация:** @docs `components/service/state/state_variable.jsx`
- **Чекпоинты:** [x] План (баг-репорт) | [x] Архитектура (устно) | [x] UI-спека (не требуется) | [x] Разработка | [x] Тесты (`state_variable.test.js`, 12/12) | [x] Review (self) | [ ] Документация (не требуется)
- **Циклы Developer → Test Writer → Reviewer:** 1/5

### TASK-024: Отбраковка набора через КМ — счётчики задания-набора

- **Статус:** REVIEW_APPROVED
- **Приоритет:** High
- **План:** баг-репорт пользователя (сценарий «Его агрегат» → «ОТБР. ТОЛЬКО АГРЕГАТ»)
- **Scope:** `DefectComponent.jsx` — синхронизация `aggregationCollection.task` и `taskId` для счётчиков. `RenderCount.jsx` без изменений.
- **Документация:** @docs `components/defect/DefectComponent.jsx`, @docs `components/defect/RenderCount.jsx`, @docs `components/service/state/state_task.jsx`
- **Чекпоинты:** [x] План (баг-репорт) | [x] Архитектура (устно) | [x] UI-спека (не требуется) | [x] Разработка | [x] Тесты (`defectCountTask.utils.test.js`, 7 кейсов) | [x] Review (cycle 1, APPROVED) | [x] Документация (не требуется)
- **Циклы Developer → Test Writer → Reviewer:** 1/5
- **История:** При скане агрегата набора `task` выставлялся в `scanDefected`; при переходе с КМ на родительский агрегат — нет, из‑за чего `RenderCount` не получал валидный `taskId`.

### TASK-022: Обработка брака (aggregate_rejects)

- **Статус:** DONE (см. `DONE.md`)
- **Приоритет:** High
- **План:** `.cursor/planner/PLAN.md` (п. 1–4)
- **Scope:** маршрут `rejectProcess`, API `getAggregateRejects`, экран `RejectProcessing`, utils, меню, `App.jsx`. Не менять `ItemCheckDm`.
- **Документация:** @docs `.cursor/planner/PLAN.md`, @docs `components/agregation/AggregationSearch.jsx`, @docs `components/agregation/aggregationSearch.utils.js`, @docs `components/service/api/api.request.jsx`, @docs `components/defect/DefectComponent.jsx`
- **Чекпоинты:** [x] План | [x] Архитектура (SPEC TASK-022) | [x] UI-спека (в SPEC) | [x] Разработка | [x] Тесты (12/12 utils) | [x] Review (self) | [ ] Документация (не требуется)
- **Циклы Developer → Test Writer → Reviewer:** 1/5

### TASK-021: Камера QRScan после перехода из «Отбраковки»

- **Статус:** DONE (см. `DONE.md`)
- **Приоритет:** High
- **План:** `.cursor/planner/PLAN-qrscan-camera-layout.md` (Approved)
- **Scope:** стили `QRScan` и пустое состояние «Отбраковки». Диалоги отбраковки и `PublicCss` не менять.
- **Документация:** @docs `.cursor/planner/PLAN-qrscan-camera-layout.md`, @docs `.cursor/planner/SPEC.md`, @docs `components/scanning/QRScan.tsx`, @docs `components/defect/DefectComponent.jsx`, @docs `node_modules/react-native-vision-camera/src/types/CameraProps.ts`
- **Чекпоинты:** [x] План | [x] Архитектура | [x] UI-спека | [x] Разработка | [x] Тесты (18/18 overlay) | [x] Review | [x] Документация (не требуется)
- **Циклы Developer → Test Writer → Reviewer:** 1/5
- **История:** Reviewer cycle 1 вернул [CHANGES_REQUESTED] по `infoContainer` и `useDmInfoArrayCameraOverlay`. Эти строки уже были в файле до TASK-021 и к правке стилей не относятся. Откат не делался. Diff задачи: `cam1`, `texture-view`, `camContainer`, `scanHintContainer`, тест пропа камеры.

### TASK-018: Проверка вложений — совпадение SSCC 20 цифр

- **Статус:** DONE (см. `DONE.md`)
- **Приоритет:** High
- **План:** `.cursor/planner/PLAN-check-attach-sscc.md` (Approved)
- **Scope:** `CheckAttach.jsx`, `checkAttach.utils.js` — сравнение корневого агрегата с `parent_check_aggr_attach` при обходе КМ → КИГУ → SSCC.
- **Документация:** @docs `.cursor/planner/PLAN-check-attach-sscc.md`, @docs `.cursor/planner/SPEC.md` (TASK-018), @docs `components/agregation/CheckAttach.jsx`, @docs `components/service/state/state_aggregation.jsx`
- **Чекпоинты:** [x] План | [x] Архитектура (SPEC TASK-018) | [x] UI-спека (не требуется) | [x] Разработка | [x] Тесты (6/6) | [x] Review (self, cycle 1) | [ ] Документация (не требуется)
- **Циклы Developer → Test Writer → Reviewer:** 1/5

### TASK-017: Поиск агрегата

- **Статус:** REVIEW_APPROVED
- **Приоритет:** High
- **План:** `.cursor/planner/PLAN.md` (Approved)
- **Scope:** меню `agregationSearch`, экран `AggregationSearch`, цепочка через `fetchParentChain`, подтверждение сканом, переход в speed через `pendingSearchOpenCode`.
- **Документация:** @docs `.cursor/planner/PLAN.md`, @docs `.cursor/planner/SPEC.md`, @docs `components/agregation/CheckAttach.jsx`, @docs `components/scanning/DMInfo.jsx`, @docs `components/scanning/parentChainUtils.js`, @docs `components/agregation/AgregationStart.jsx`, @docs `components/service/state/state_aggregation.jsx`, @docs `components/service/api/api.request.jsx`, @docs `components/service/state/state_status.jsx`, @docs `style/var_style.js`
- **Чекпоинты:** [x] План | [x] Архитектура | [x] UI-спека | [x] Разработка | [x] Тесты (aggregationSearch.utils + parentChainUtils) | [x] Review (self)
- **Циклы Developer → Test Writer → Reviewer:** 0/5

### TASK-014: Поддержка весовых GS1 AI 3100–3105

- **Статус:** REVIEW_APPROVED
- **Приоритет:** High
- **План:** пользователь явно разрешил считать требования и решения из диалога утверждённым планом TASK-014 без изменения текущего `PLAN.md`
- **Scope:** строгий разбор AI `3100`–`3105` с `N6`, точное преобразование в integer grams, сохранение полного `dm_tail`, корректный dedupe по полному коду, агрегация и обратная совместимость печати. Без UI, новых API endpoints/DTO и новой поддержки `335n`.
- **Документация:** @docs `.cursor/planner/PLAN.md`, @docs `.cursor/planner/SPEC.md`, @docs `.cursor/planner/SOURCES.md`, @docs `components/service/state/state.jsx`, @docs `components/service/state/state_scan_code.jsx`, @docs `components/service/state/state_structure_dm.js`, @docs `components/tasks/Serialization.jsx`, @docs `components/service/state/state_aggregation.jsx`, @docs `components/scanning/scanDedup.js`, @docs `components/service/state/state_variable.jsx`, @docs `components/sets/SetNew.jsx`, @docs `components/write_off/writeOffResolveUnknownCode.js`, @docs `components/service/api/api.request.jsx`, @web `https://ref.gs1.org/ai/3100`, @web `https://ref.gs1.org/ai/3101`, @web `https://ref.gs1.org/ai/3102`, @web `https://ref.gs1.org/ai/3103`, @web `https://ref.gs1.org/ai/3104`, @web `https://ref.gs1.org/ai/3105`
- **Чекпоинты:** [x] План (утверждён в диалоге) | [x] Архитектура (`SPEC.md`) | [x] UI-спека (не требуется) | [x] Разработка | [x] Тесты (12 suites, 118 tests) | [x] Review (cycle 5 APPROVED) | [ ] Документация
- **Циклы Developer → Test Writer → Reviewer:** 5/5
- **История:** Test Writer выявил production-дефект weighted milk; Developer исправил legacy `len`. Review cycle 1: исправлены полный tail и передача веса SetNew/AggregationPatch. Review cycle 2: исправлены zero fallback, invalid success и контроль печати, тесты 94/94. Review cycle 3: обнаружены потеря GS-границы в `stripWeightVolumeSuffix`, потеря `a.weight` при восстановлении level-0 и преобразование ошибки печати в ноль. Запрошен обязательный анализ Architect.
- **Анализ цикла 3:** требования однозначны; причина — неполная реализация инвариантов и отсутствие негативных integration-тестов. Все три finding подтверждены. Уточнение пользователя/Planner не требуется; разрешён минимальный возврат Developer.
- **Review cycle 4:** backend fallback weight теряется в Serialization/Agregation/AgregationSpeed; AgregationSpeed и Agregation продолжают success/API flow после `addDMGroup === false`.
- **Cycle 5 Developer:** закрыт remaining finding в `Serialization.jsx` — при `addDMGroup === false` вызывается существующий `scanError`, `completeAggrigate*` не идёт, PATCH DM не откатывается. Agregation/AgregationSpeed уже имели tail+backend weight и await/false на всех путях.
- **Cycle 5 Test Writer:** расширен `Serialization.weight.test.js`; созданы `Agregation.weight.test.js` и `AgregationSpeed.weight.test.js`. 12 suites / 118 tests.
- **Review cycle 5:** `[APPROVED]`. Findings 1 и 2 закрыты на всех путях Serialization / Agregation / AgregationSpeed. Контракт 3100–3105 сохранён. PROJECT_DOCS не обновлялся в этом цикле.

### TASK-013: HeaderInfoBar — свайп вверх, модалка со всеми описаниями

- **Статус:** REVIEW_APPROVED
- **Документация:** @docs `.cursor/planner/SPEC.md`, @docs `components/UI/HeaderInfoBar.jsx`, @docs `components/UI/modal/ModalUI_v1.jsx`
- **Чекпоинты:** [x] План | [x] Архитектура | [x] Разработка | [x] Тесты (нет автотестов UI; ручная проверка) | [x] Review (self)

### TASK-012: Двухшаговый выбор уровня при выборе задания в сборе агрегата

- **Статус:** IN_DEVELOPMENT
- **Документация:** @docs `components/agregation/AgregationStart.jsx`, @docs `components/agregation/QueryAggregationLevelChoice.jsx`, @docs `components/agregation/ListTaskAggregation.jsx`
- **Чекпоинты:** [x] Архитектура (устно) | [ ] Разработка | [ ] Тесты | [ ] Review

### TASK-011: Параллельная сборка набор L0 + агрегат L1

- **Статус:** DONE
- **Документация:** @docs `.cursor/planner/SPEC.md`
- **Чекпоинты:** [x] Архитектура | [x] Разработка | [x] Тесты (8/8 utils) | [x] Review (self) | [x] Неполный L1 из наборов (кнопка + NoCompectCheck)

## Завершённые

См. `DONE.md` (включая TASK-009, TASK-010, TASK-011, TASK-019, TASK-020)
