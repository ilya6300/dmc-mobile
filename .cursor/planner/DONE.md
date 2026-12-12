# Завершённые задачи DMC Mobile

> Архив задач со статусом `DONE`. Orchestrator переносит записи из `TASKS.md`.

## Задачи

### TASK-026: Экран «Информация по коду» — отображение агрегата (в т.ч. 0-го уровня и EAN-128)

- **Завершено:** 2026-12-12
- **Исполнитель:** Orchestrator → Planner → Architect → React Native Developer → React Native Test Writer → React Native Reviewer
- **Краткий итог:** Исправлен порядок аргументов `buildAggregateBarcode(aggregatInfo, dm_id)` в `DMInfo.jsx` и добавлена null-safe защита с fallback `dm_id?.dm` в `dmInfoDetailHelpers.js`; исправлен приоритет операторов `||`/`&&` в условии блока «Не в агрегате» в `AggrResultStructura.jsx`; проверена сквозная обработка EAN-128 при найденном агрегате.
- **Проверки:** `dmInfoDetailHelpers.test.js` (4), `AggrResultStructura.test.js` (5), `DMInfo.finalizeStructureAndCrpt.test.js` (8), `state_structure_dm.identifyCode.test.js` (19) — 4 suites / 36 tests passed; Review cycle 1 `[APPROVED]`.
- **Документация:** `PROJECT_DOCS.md` не требуется.

#### Изменённые / новые файлы

- `components/scanning/DMInfo.jsx`
- `components/scanning/dmInfoDetailHelpers.js`
- `components/scanning/AggrResultStructura.jsx`
- `components/scanning/dmInfoDetailHelpers.test.js`
- `components/scanning/AggrResultStructura.test.js`
- `.cursor/planner/SPEC.md` (раздел TASK-026)

### TASK-023: UX — экран «Обработка брака»

- **Завершено:** 2026-11-11
- **Исполнитель:** Orchestrator → React Native Developer → Test Writer → Reviewer
- **Краткий итог:** Компактная шапка (причина, прогресс, «Подробнее»), однострочные вкладки, модалка с selectable-кодами, контраст строк на светлой теме. П.1 и п.3 UX-ревью не делались.
- **Проверки:** `rejectProcessing.utils.test.js` 12/12.
- **Документация:** не требуется.

#### Изменённые файлы

- `components/reject/RejectProcessing.jsx`
- `components/reject/rejectProcessing.utils.js`
- `components/reject/rejectProcessing.utils.test.js`

### TASK-022: Обработка брака (aggregate_rejects)

- **Завершено:** 2026-11-11
- **Исполнитель:** Orchestrator → React Native Developer
- **Краткий итог:** Пункт меню «Обработка брака», экран со сканом, `GET aggregate_rejects`, шапка отказа, вкладки при нескольких отказах, список вложений с проверкой сканом и модалкой деталей. «Собрать»/«Забыть» — заглушки.
- **Проверки:** `rejectProcessing.utils.test.js` 12/12.
- **Документация:** `PROJECT_DOCS.md` не требуется.

#### Изменённые / новые файлы

- `components/reject/RejectProcessing.jsx`
- `components/reject/rejectProcessing.utils.js`
- `components/reject/rejectProcessing.utils.test.js`
- `components/service/api/api.request.jsx`
- `components/service/routing/routing.jsx`
- `components/menu/Menu.jsx`
- `App.jsx`
- `.cursor/planner/SPEC.md` (раздел TASK-022)

### TASK-021: Камера QRScan после перехода из «Отбраковки»

- **Завершено:** 2026-11-10
- **Исполнитель:** React Native Developer (конвейер Orchestrator)
- **Краткий итог:** Превью камеры заполняет контейнер текущего экрана (`absoluteFill`, `texture-view`, ширина 100%, обрезка). Пустая подсказка «Отбраковки» больше не растягивает камеру на ширину окна.
- **Не изменено:** `PublicCss`, логика сканера, общий `infoContainer` диалогов отбраковки, мультикамера отбраковки.
- **Проверки:** `QRScan.overlayLifecycle.test.tsx` 18/18. Reviewer отметил уже существовавшие до задачи строки `infoContainer` и `useDmInfoArrayCameraOverlay`; откат не делался.
- **Документация:** `PROJECT_DOCS.md` не требуется — публичные API и бизнес-процесс не менялись.

#### Изменённые файлы

- `components/scanning/QRScan.tsx`
- `components/defect/DefectComponent.jsx`
- `components/scanning/QRScan.overlayLifecycle.test.tsx`

### TASK-020: Массовая камера — стабильность рамок при пропусках детекции

- **Завершено:** 2026-11-05
- **Исполнитель:** React Native Developer (конвейер Orchestrator)
- **Зависимость:** TASK-019; подтверждённая пользователем геометрия сохранена без изменений.
- **Краткий итог:** Устранён flicker массовых рамок: measured-геометрия сопоставляется детерминированно, display-геометрия сглаживается с окном 120 мс, краткие пропуски удерживаются до подтверждения отсутствия, а при прекращении callback stale fallback удаляет рамку за 600–700 мс. Relocation дальше 48 px сохраняет identity и не создаёт ghost.
- **Не изменено:** формула и округление координат, квадратность DataMatrix, visibility, UI/presentation, tap/payload, API/session TTL, `onArrayCodeLost` и single scan flow.
- **Проверки:** lifecycle 12/12; scanning 9 suites / 73 tests passed; `npx tsc --noEmit`, IDE lint и diff-check passed; ESLint 0 errors / 2 existing warnings. Review cycle 1: `[APPROVED]`.
- **Документация:** отдельное обновление `PROJECT_DOCS.md`, QA-документ и Release Notes не требуются: публичные API, stores, архитектура и бизнес-процессы не менялись; технический и ручной acceptance-контракт сохранён в `SPEC.md`; релиз версии не заявлен.

#### Изменённые файлы

- `components/scanning/QRScan.tsx`
- `components/scanning/QRScan.overlayLifecycle.test.tsx`

### TASK-019: Массовая камера — корректные рамки DataMatrix

- **Завершено:** 2026-11-05
- **Исполнитель:** React Native Developer (конвейер Orchestrator)
- **Краткий итог:** Исправлено отображение массовых рамок камеры: Android landscape frame преобразуется в portrait preview с единым `cover` scale и center crop; DataMatrix получает квадратную рамку с ошибкой центра не более 0.5 px; полностью невидимые и stale overlay удаляются, при этом lifetime preview-сессии не изменён.
- **Проверки:** 9 suites / 65 tests passed; `npx tsc --noEmit` passed; IDE lint clean; ESLint 0 errors / 2 existing warnings. Review cycle 2: `[APPROVED]`.
- **Документация:** отдельное обновление `PROJECT_DOCS.md`, QA-документ и Release Notes не требуются: публичные API/архитектура/stores и бизнес-процессы не менялись; ручные acceptance-критерии сохранены в `SPEC.md`; релиз версии не заявлен.

#### Изменённые файлы

- `components/scanning/QRScan.tsx`
- `components/scanning/codeOverlayGeometry.ts` (создан)
- `components/scanning/CodeOverlayLayer.tsx` (создан)
- `components/scanning/codeOverlayGeometry.test.ts` (создан)
- `components/scanning/QRScan.overlayLifecycle.test.tsx` (создан)
- `components/scanning/CodeOverlayLayer.test.tsx` (создан)

### TASK-018: Проверка вложений — SSCC 20 цифр

- **Завершено:** 2026-10-30
- **Краткий итог:** `sameAggregateCode` в `checkAttach.utils.js`; исправлено ложное «Код НЕ найден» при `parent_id`, совпадающем с отсканированным SSCC из 20 цифр (цепочка через КИГУ). Тесты: 6/6 `checkAttach.utils.test.js`.

#### Изменённые файлы

- `components/agregation/checkAttach.utils.js` (создан)
- `components/agregation/checkAttach.utils.test.js` (создан)
- `components/agregation/CheckAttach.jsx`

### TASK-016: Доработка таблицы цепочки (уровень 0, вес, nbr_in_tsk)

- **Завершено:** 2026-10-20
- **Краткий итог:** В цепочку добавлен стартовый узел (ур. 0); колонка «Вес» только при `result.unit !== 'U'`; заголовок `nbr_in_tsk`.

### TASK-015: Рекурсивная цепочка родителей в AggrResultStructura и таблица

- **Завершено:** 2026-10-20
- **Исполнитель:** React Native Developer (конвейер Orchestrator)
- **Краткий итог:** Заменён двухуровневый `checkParent` на `fetchParentChain` с обходом `parent_id` и защитой от циклов; таблица родителей (уровень, код, №, вес, статус) в `ParentAggregateChainTable`. Тесты: 13/13 `parentChainUtils.test.js`.

#### Изменённые файлы

- `components/scanning/parentChainUtils.js` (создан)
- `components/scanning/parentChainUtils.test.js` (создан)
- `components/scanning/ParentAggregateChainTable.jsx` (создан)
- `components/scanning/AggrResultStructura.jsx`

### TASK-011: Параллельная сборка набор L0 + агрегат L1

- **Завершено:** 2026-10-06
- **Исполнитель:** React Native Developer (конвейер Orchestrator)
- **Краткий итог:** В «Сбор набора» (`type_sets === 'new'`) после выбора задания — выбор L0 / L0+L1; цепочка `groupParent` и печати L1 через `runParallelBuildAfterUnit`, `isParallelBuildActive`. L0 без изменений (`addCountSet`, `printingSet`). Тесты: 8/8 `aggregationBuild.utils.test.js`.

#### Изменённые файлы

- `components/agregation/aggregationBuild.utils.js`
- `components/agregation/aggregationBuild.utils.test.js`
- `components/agregation/parallelBuildAfterUnit.js` (создан)
- `components/agregation/ParallelBuildParentPanel.jsx` (создан)
- `components/agregation/Agregation.jsx`
- `components/agregation/QueryAggregationLevelChoice.jsx`
- `components/service/state/state_aggregation.jsx`
- `components/service/state/state_sets.jsx`
- `components/service/api/api.request.jsx`
- `components/sets/SetsStart.jsx`
- `components/sets/SetNew.jsx`

### TASK-010: GTIN в начало списка при добавлении кода в набор

- **Завершено:** 2026-10-06
- **Исполнитель:** React Native Developer (конвейер Orchestrator)
- **Краткий итог:** После `addCountSet` / `addCheakGroup` затронутый GTIN перемещается в начало `setCollection.set` через `moveGtinToFront`. UI `SetInfoListBlockV1/V2` без изменений. Тесты: 4/4 `state_sets.moveGtinToFront.test.js`. Review: APPROVED.

#### Изменённые файлы

- `components/service/state/state_sets.jsx`
- `components/service/state/state_sets.moveGtinToFront.test.js` (создан)

### TASK-009: Параллельная сборка L / L+1 в «Сбор агрегата»

- **Завершено:** 2026-10-02
- **Исполнитель:** React Native Developer (конвейер Orchestrator)
- **Краткий итог:** После gate-проверок при старте `new` показывается выбор целевого уровня (имена упаковок L / L+1). Состояние `aggregationBuildTargetLevel` / `aggregationBuildActiveLvl` (без `aggregationActive.yes`). Параллельная цепочка печати и `groupParent` в `Agregation.jsx`. Тесты: 3/3 `aggregationBuild.utils.test.js`. Review: APPROVED.

#### Изменённые файлы

- `components/agregation/QueryAggregationLevelChoice.jsx` (создан)
- `components/agregation/aggregationBuild.utils.js` (создан)
- `components/agregation/aggregationBuild.utils.test.js` (создан)
- `components/agregation/AgregationStart.jsx`
- `components/agregation/ListTaskAggregation.jsx`
- `components/agregation/Agregation.jsx`
- `components/service/state/state_aggregation.jsx`

### TASK-008: Списание — POST dm при найденной продукции по GTIN

- **Завершено:** 2026-10-02
- **Исполнитель:** React Native Developer
- **Краткий итог:** После `getGtin` для кода не из БД вызывается `postDM` (`buildWriteOffDmPostPayload` по образцу SetNew); в список списания код попадает только при успешном POST. Ошибка POST — `MSG_POST_DM_FAILED`. Тесты: 9/9 в `writeOffResolveUnknownCode.test.js`. Review: APPROVED.

#### Изменённые файлы

- `components/write_off/writeOffResolveUnknownCode.js`
- `components/write_off/WriteOff.jsx`
- `components/write_off/writeOffResolveUnknownCode.test.js`

### TASK-007: Списание — коды маркировки, отсутствующие в БД

- **Завершено:** 2026-10-01 (доработка POST dm — TASK-008)
- **Исполнитель:** React Native Developer
- **Краткий итог:** При отсутствии КМ и агрегата в БД извлекается GTIN (`identifyCode` + fallback `checkDmCode`), проверка `getGtin`; сообщения по типу DataMatrix. Регистрация КМ в БД — TASK-008.

#### Изменённые файлы

- `components/write_off/WriteOff.jsx`
- `components/write_off/writeOffResolveUnknownCode.js` (создан)
- `components/write_off/writeOffResolveUnknownCode.test.js` (создан)

### TASK-005: `getTask` — выбор endpoint по версии сервера

- **Завершено:** 2026-09-14
- **Исполнитель:** React Native Developer
- **Краткий итог:** `getTask` использует ту же ветку, что `getAllTasks`: при `1047` в `version_server` — `tasks/list?tasks=&view=full`, иначе `tasks/unified_query?tasks=`. Тесты: 2/2 в `api.request.getTask.test.js`. Review: APPROVED.

#### Изменённые файлы

- `components/service/api/api.request.jsx`
- `components/service/api/api.request.getTask.test.js` (создан)

### TASK-006: Печать — пустой host принтера

- **Завершено:** 2026-09-14
- **Исполнитель:** React Native Developer
- **Краткий итог:** В `tsdPrinting` перед POST проверяется `setting_printer.host`; при пустом значении показывается «Нет связи с принтером», запрос на станцию печати не отправляется. Тест: 1/1 в `api.request.tsdPrinting.test.js`. Review: APPROVED.

#### Изменённые файлы

- `components/service/api/api.request.jsx`
- `components/service/api/api.request.tsdPrinting.test.js` (создан)

### TASK-004: Проверка структуры КИГУ при агрегации

- **Завершено:** 2026-09-11
- **Исполнитель:** React Native Developer
- **Краткий итог:** В `codegenAggrKigu` добавлена валидация полного GS1-кода через `identifyCode` до назначения `data_kigu`. Хелпер `buildFullKiguCode` собирает код из `dm_93` или `dm_91`+`dm_92`. Невалидный КИГУ отклоняется с уведомлением и повторным запросом; валидация не зависит от `check_structure_dm`. Тесты: 4/4 pass. Review: APPROVED.

#### Изменённые файлы

- `components/service/api/api.request.jsx`
- `components/service/api/api.request.codegenAggrKigu.test.js` (создан)

#### Опциональные доработки (minor, не блокируют)

- Вынести нормализацию `dm_91`/`dm_92` в общий хелпер (дублирование с `postAggregation`)
- Тест на `lifeCode === 'expired'` → `continue`

### TASK-003: Централизованная классификация кодов и панель структуры

- **Завершено:** 2026-09-10
- **Исполнитель:** React Native Developer
- **Краткий итог:** `identifyCode` / `isGs1Like` в `state_structure_dm.js`, расширенный `structureDm` с состоянием ЦРПТ, единый `finalizeStructureAndCrpt` в DMInfo, неблокирующая панель `CheckStructureDM` (4 строки), presentational `LoaderBlueRow`, `ModalUI_v1 blocking={false}`. Тесты: 15/15 pass. Review: APPROVED.

#### Изменённые файлы

- `components/service/state/state_structure_dm.js`
- `components/service/state/state.jsx`
- `components/scanning/DMInfo.jsx`
- `components/UI/LoaderBlueRow.jsx`
- `components/scanning/ResultComponent.jsx`
- `components/scanning/ResultAggregate.jsx`
- `components/scanning/CheckStructureDM.jsx`
- `components/UI/modal/ModalUI_v1.jsx`
- `components/ConteinerApp.jsx`
- `App.jsx`
- `components/service/state/state_structure_dm.identifyCode.test.js` (создан)
- `components/scanning/DMInfo.finalizeStructureAndCrpt.test.js` (создан)

#### Опциональные доработки (minor, не блокируют)

- Пустой код в `identifyCode` возвращает `KITU` вместо «не определён»
- Тест race condition при двух быстрых сканах
- Тест `MARKING` с `confidence: 'likely'`

### TASK-002: Сокращение длинных названий агрегатов/упаковок

- **Завершено:** 2026-09-09
- **Исполнитель:** React Native Developer
- **Краткий итог:** Общая утилита `text.utils.jsx`, доработка `BtnStyle` (Pressable + 2 строки ellipsis), ScrollView на экранах выбора уровня, `numberOfLines`/`truncateText` на текстовых блоках. Покрыты все 5 сценариев PLAN.md. Тесты: 9/9 pass. Review: APPROVED.

#### Изменённые файлы

- `components/service/utils/text.utils.jsx` (создан)
- `components/service/utils/text.utils.test.js` (создан)
- `components/UI/buttons/BtnStyle.jsx`
- `components/agregation/ListTaskAggregation.jsx`
- `components/scanning/QueryTaskAgregation.jsx`
- `components/printing/RePrinting.jsx`
- `components/agregation/Agregation.jsx`
- `components/agregation/CheckAttach.jsx`
- `components/tasks/Serialization.jsx`
- `components/scanning/ResultAggregate.jsx`
- `components/tasks/ItemTasks.jsx`
- `components/agregation/ItemTaskAggregation.jsx`
- `jest.config.js` (поддержка .jsx в тестах)

#### Опциональные доработки (minor, не блокируют)

- `flex: 1` на ScrollView в `QueryTaskAgregation.jsx` и `RePrinting.jsx`
- Подключить `getMaxCharsForWidth(state.wDisplay)` вместо фиксированного `TEXT_LIMIT.INLINE`
