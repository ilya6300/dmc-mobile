# Задачи DMC Mobile

> **Только Orchestrator** изменяет этот файл и статусы задач.

## Чекпоинты плана

- [x] План согласован (`PLAN.md` → Approved)
- [x] Задачи созданы
- [x] Архитектура готова (`SPEC.md` → Approved)
- [x] TASK-006: планирование и архитектура
- [x] Разработка завершена (TASK-006)
- [x] TASK-007: scroll 2x + skip status
- [ ] Review пройден
- [ ] Документация обновлена (после `REVIEW_APPROVED`):
  - [ ] `docs/qa/<TASK-ID>.md`
  - [ ] `docs/release-notes/<TASK-ID>.md` + `docs/CHANGELOG.md`
  - [ ] `docs/technical/<TASK-ID>.md` + `PROJECT_DOCS.md`
- [ ] Задачи перенесены в `DONE.md`

## Статусы

| Статус | Описание |
|---|---|
| `PLANNED` | Задача сформирована Planner |
| `ARCHITECTURE` | Спецификация на согласовании (`SPEC.md` → In Review) или принята (`Approved`) |
| `IN_DEVELOPMENT` | Разработчик в работе |
| `DEVELOPMENT_COMPLETE` | Код готов, ждёт тестов |
| `IN_TESTING` | Test Writer в работе |
| `TESTING_COMPLETE` | Тесты готовы, ждёт Review |
| `IN_REVIEW` | Reviewer в работе |
| `REVIEW_APPROVED` | Review пройден |
| `IN_DOCUMENTATION` | Документация в работе |
| `DONE` | Задача завершена |
| `BLOCKED` | Остановлена (зацикливание, блокер) |

## Активные задачи

### TASK-001: Удаление мёртвого кода auto_test

- **Статус:** IN_REVIEW
- **Приоритет:** High
- **Исполнитель:** React Native Developer
- **Зависимости:** нет

#### Чекпоинты задачи

- [x] PLANNED
- [x] ARCHITECTURE
- [x] IN_DEVELOPMENT
- [x] DEVELOPMENT_COMPLETE
- [x] IN_TESTING
- [x] TESTING_COMPLETE
- [x] IN_REVIEW
- [ ] REVIEW_APPROVED
- [ ] IN_DOCUMENTATION
- [ ] DONE

#### Описание

Удалить неиспользуемый код старого модуля автотестирования и все его следы в production-компонентах. **Не затрагивать** `components/test/*`.

**Удалить:**
- `components/service/state/auto_test_settings.jsx`
- `components/service/state/auto_test_state.jsx`
- `components/service/autoTest/TestComponent.jsx`
- `components/service/autoTest/serialisation/state_autotest_serialisation.jsx`
- `components/service/autoTest/reprint/state_autotest_reprint.jsx`
- `components/service/autoTest/dm_info/state_autotest_dm_info.jsx`

**Очистить следы в:**
- `components/tasks/TaskStart.jsx`
- `components/printing/RePrinting.jsx`
- `components/scanning/DMInfo.jsx`
- `components/scanning/ResultComponent.jsx`
- `components/scanning/QueryTaskAgregation.jsx`
- `components/service/api/api.request.jsx` (imports + мёртвый `getDmInTask`)

**После cleanup:** документация — на этапе `IN_DOCUMENTATION` (QA, Release Notes, Technical Documentation Writer).

#### Критерии готовности

- [x] Перечисленные файлы удалены
- [x] Нет импортов `auto_test_*`, `state_autotest_*`, `TestComponent` вне `components/test/`
- [x] `components/test/*` не изменён
- [ ] Приложение собирается; ручная проверка DMInfo, Сериализация, Агрегация, Повтор печати — без регрессий
- [ ] Документация заполнена на этапе `IN_DOCUMENTATION` (см. `docs/qa/`, `docs/release-notes/`, `docs/technical/`, `PROJECT_DOCS.md`)

#### Документация

- @docs `PROJECT_DOCS.md`
- @docs `components/scanning/BroadcastReceiverScaner.jsx`
- @docs `components/test/state.debug.js`
- @docs `components/service/api/api.request.jsx`
- @docs `components/scanning/DMInfo.jsx`, `TaskStart.jsx`, `RePrinting.jsx`, `ResultComponent.jsx`, `QueryTaskAgregation.jsx`

#### Циклы Developer→Test→Review
1

#### История
- 2026-07-29 — создано Planner
- 2026-07-29 — план Approved, задача создана Orchestrator
- 2026-07-31 — cleanup подтверждён, передано Test Writer (TASK-001..005)
- 2026-07-31 — Review цикл 1: замечания исправлены (DMInfo useEffect, assert dateSer/emission_date, runner stop/load)

---

### TASK-002: Архитектура модуля автоматического тестирования

- **Статус:** DONE
- **Приоритет:** Critical
- **Исполнитель:** Architect → `SPEC.md`
- **Зависимости:** TASK-001

#### Чекпоинты задачи

- [x] PLANNED
- [x] ARCHITECTURE
- [x] IN_DEVELOPMENT
- [x] DEVELOPMENT_COMPLETE
- [ ] IN_TESTING
- [ ] TESTING_COMPLETE
- [ ] IN_REVIEW
- [ ] REVIEW_APPROVED
- [ ] IN_DOCUMENTATION
- [ ] DONE

#### Описание

Спроектировать расширяемую архитектуру нового dev-only модуля автотестирования. Учесть согласованные решения из `PLAN.md` и черновик сценария DMInfo от пользователя. Результат — `SPEC.md` со статусом `In Review` → `Approved`.

Ключевые требования:
- Dev-only (не в production)
- Overlay UI поверх всего; активация/деактивация через store автотестирования
- Независимый Scanner Driver (не `components/test/*`)
- Структура `autoTestData` (taskid, task, counters, list_dm, list_aggregate, index_scan)
- Загрузка данных: `autoTestApi.fetchDmListByTaskId` (новый код модуля), `apiRequest.getTask` (вызов без изменений)
- MVP: только test case «Информация по коду» (3 сканирования, интервал 4 с)
- UI отчёта: скролл шагов; клик по ошибке → детальный лог; кнопка возврата

#### Критерии готовности

- [ ] `SPEC.md` описывает все подсистемы и `autoTestData`
- [ ] Зафиксированы API-методы с сигнатурами из кода проекта
- [ ] Описан пилотный сценарий DMInfo пошагово
- [ ] Описана стратегия вызова `requestDm` без жёсткой связанности (или обоснованное исключение)
- [ ] `SPEC.md` → Approved пользователем

#### Документация

- @docs `.cursor/planner/PLAN.md`
- @docs `PROJECT_DOCS.md`
- @docs `components/service/routing/routing.jsx`
- @docs `components/service/state/state_scan_code.jsx`
- @docs `components/scanning/BroadcastReceiverScaner.jsx`
- @docs `components/scanning/DMInfo.jsx`
- @docs `components/scanning/ResultComponent.jsx`
- @docs `components/service/api/api.request.jsx`
- @web https://mobx.js.org/README.html — makeAutoObservable

#### Циклы Developer→Test→Review
0

#### История
- 2026-07-29 — создано Planner
- 2026-07-29 — статус ARCHITECTURE, Architect в работе

---

### TASK-003: Ядро модуля (Store, Data Loader, Drivers, Runner, Assertions, Report)

- **Статус:** IN_REVIEW
- **Приоритет:** Critical
- **Исполнитель:** React Native Developer
- **Зависимости:** TASK-001, TASK-002 (SPEC Approved)

#### Чекпоинты задачи

- [x] PLANNED
- [x] ARCHITECTURE
- [x] IN_DEVELOPMENT
- [x] DEVELOPMENT_COMPLETE
- [x] IN_TESTING
- [x] TESTING_COMPLETE
- [x] IN_REVIEW
- [ ] REVIEW_APPROVED
- [ ] IN_DOCUMENTATION
- [ ] DONE

#### Описание

Реализовать ядро модуля в `components/service/autoTest/` по `SPEC.md`:
- AutoTest Store (`autoTestData`, флаг активации overlay, жизненный цикл прогона)
- Data Loader (загрузка кодов и задания по API, формирование counters)
- Navigation Driver (переход на `info` без прямого вызова роутера из test case)
- Scanner Driver (независимый псевдоскан; инъекция кода в DMInfo flow)
- Assertion Engine (проверки result, counters, UI-состояния)
- Report Manager (журнал шагов + детальный лог ошибки)
- AutoTest Runner (оркестрация шагов; регистрация test cases)
- Инфраструктура Test Cases (контракт + реестр)

#### Критерии готовности

- [ ] Все подсистемы реализованы по `SPEC.md`
- [ ] Dev-only: модуль не активен при `moduleEnabled === false` в store
- [ ] `autoTestData` формируется по спецификации
- [ ] Runner запускает зарегистрированные сценарии без изменения ядра
- [ ] Нет зависимостей от `components/test/*`
- [ ] Существующие методы `api.request.jsx` не изменены (только вызов `getTask`; список КМ — через `autoTestApi`)

#### Документация

- @docs `.cursor/planner/SPEC.md`
- @docs `components/service/state/state.jsx`
- @docs `components/service/routing/routing.jsx`
- @docs `components/service/api/api.request.jsx`
- @docs `components/scanning/DMInfo.jsx`
- @web https://mobx.js.org/README.html
- @web https://jestjs.io/docs/getting-started

#### Циклы Developer→Test→Review
1

#### История
- 2026-07-29 — создано Orchestrator (объединение TASK-003..009 Planner)
- 2026-07-31 — Jest-тесты ядра (52), исправления по Review цикл 1

---

### TASK-004: UI overlay — панель управления и отчёт

- **Статус:** IN_REVIEW
- **Приоритет:** High
- **Исполнитель:** React Native Developer
- **Зависимости:** TASK-003

#### Чекпоинты задачи

- [x] PLANNED
- [x] ARCHITECTURE
- [x] IN_DEVELOPMENT
- [x] DEVELOPMENT_COMPLETE
- [x] IN_TESTING
- [x] TESTING_COMPLETE
- [x] IN_REVIEW
- [ ] REVIEW_APPROVED
- [ ] IN_DOCUMENTATION
- [ ] DONE

#### Описание

Overlay-компонент поверх всего UI (`zIndex` максимальный):
- Отображение `taskid`
- Скроллируемый журнал шагов (тест — результат)
- Клик по ошибке → переключение на детальный лог
- Кнопка возврата к журналу
- Кнопки запуска/остановки (по SPEC)
- Подключение в `App.jsx` / `ConteinerApp.jsx` с условием `autoTestStore.moduleEnabled`

#### Критерии готовности

- [ ] Панель рендерится поверх всех экранов при активации
- [ ] Журнал и детальный лог переключаются по флагу
- [ ] Отображается taskid и статус текущего шага
- [ ] Стили согласованы с `components/UI/`

#### Документация

- @docs `.cursor/planner/SPEC.md`
- @docs `App.jsx`
- @docs `components/ConteinerApp.jsx`
- @docs `components/UI/buttons/`, `components/UI/modal/`

#### Циклы Developer→Test→Review
1

#### История
- 2026-07-29 — создано Orchestrator
- 2026-07-31 — Jest-тесты overlay (в составе autoTest suite)

---

### TASK-005: Test case — «Информация по коду» (DMInfo)

- **Статус:** IN_REVIEW
- **Приоритет:** High
- **Исполнитель:** React Native Developer
- **Зависимости:** TASK-003, TASK-004

#### Чекпоинты задачи

- [x] PLANNED
- [x] ARCHITECTURE
- [x] IN_DEVELOPMENT
- [x] DEVELOPMENT_COMPLETE
- [x] IN_TESTING
- [x] TESTING_COMPLETE
- [x] IN_REVIEW
- [ ] REVIEW_APPROVED
- [ ] IN_DOCUMENTATION
- [ ] DONE

#### Описание

Пилотный end-to-end сценарий по черновику пользователя и `SPEC.md`:
1. Предусловие: `autoTestData.list_dm` не пуст
2. Навигация на «Информация по коду»
3. Проверка рендера DMInfo
4. 3× псевдосканирование с интервалом 4 с; `index_scan++` после каждого
5. Проверка `ResultComponent` и полей `result` для `aggregate = false`
6. Запись каждого шага в отчёт

#### Критерии готовности

- [ ] Сценарий зарегистрирован в реестре без изменения Runner
- [ ] Все assert-ы из SPEC проходят на подготовленном taskid
- [ ] При ошибке — корректный fail-лог с переключением в UI
- [ ] Jest-тесты сценария (Test Writer)

#### Документация

- @docs `.cursor/planner/SPEC.md`
- @docs `components/scanning/DMInfo.jsx`
- @docs `components/scanning/ResultComponent.jsx`
- @docs `components/service/api/api.request.jsx`
- @web https://callstack.github.io/react-native-testing-library/

#### Циклы Developer→Test→Review
1

#### История
- 2026-07-29 — создано Orchestrator
- 2026-07-31 — Jest-тесты dmInfoTestCase, server_status precondition, assert dateSer/emission_date

---

### TASK-006: Overlay UI v2 + index_scan + настройки

- **Статус:** DONE
- **Приоритет:** High
- **Исполнитель:** React Native Developer
- **Зависимости:** TASK-003, TASK-004

#### Чекпоинты задачи

- [x] PLANNED
- [x] ARCHITECTURE
- [x] IN_DEVELOPMENT
- [x] DEVELOPMENT_COMPLETE
- [x] IN_TESTING
- [x] TESTING_COMPLETE
- [x] IN_REVIEW
- [x] REVIEW_APPROVED
- [x] IN_DOCUMENTATION
- [x] DONE

#### Описание

По `PLAN.md` (текущая задача):

1. **index_scan:** сброс только при переходе с «Информация по коду»; между сценариями сериализации индекс не сбрасывать.
2. **Настройки:** убрать кнопку «Выйти из настроек» снизу (выход через ← в шапке).
3. **UI overlay:** карточки шагов, Summary + ProgressBar, группировка по test case, сворачиваемые секции, ErrorDetailCard, CounterTable, поиск/фильтры, копирование, время шагов.

**Ограничения:** не менять MobX Store, AutoTestRunner, ReportManager; только UI-слой и test cases (index_scan).

#### Критерии готовности

- [x] index_scan сбрасывается после dm-info, не между serialization test cases
- [x] Кнопка выхода из настроек удалена
- [x] Новый UI overlay по спецификации
- [x] Jest-тесты (83 в autoTest suite)
- [x] Документация на этапе `IN_DOCUMENTATION`

#### Документация

- @docs `.cursor/planner/PLAN.md` (текущая задача)
- @docs `components/service/autoTest/ui/AutoTestOverlay.jsx`
- @docs `components/service/autoTest/engine/reportManager.js`
- @docs `components/UI/ProgressBarSeccess.jsx`

#### Циклы Developer→Test→Review
0

#### История
- 2026-08-03 — создано Orchestrator (PLAN.md текущая задача)
- 2026-08-03 — реализация, 83 Jest-тестов, документация, DONE

---

### TASK-007: Scroll 2x + нейтральный статус «уже верифицирован»

- **Статус:** DONE
- **Приоритет:** High
- **Исполнитель:** React Native Developer
- **Зависимости:** TASK-006

#### Чекпоинты задачи

- [x] PLANNED
- [x] ARCHITECTURE
- [x] IN_DEVELOPMENT
- [x] DEVELOPMENT_COMPLETE
- [x] IN_TESTING
- [x] TESTING_COMPLETE
- [x] IN_REVIEW
- [x] REVIEW_APPROVED
- [x] IN_DOCUMENTATION
- [x] DONE

#### Описание

По `PLAN.md` (текущая задача):

1. Увеличить область скролла отчёта в 2 раза.
2. «Код уже верифицирован» — статус `skip` (серый), не FAIL; не влияет на % прогресса.

#### Критерии готовности

- [x] `REPORT_SCROLL_MAX_HEIGHT` удвоен, панель расширена
- [x] `reportManager.skipStep()`, UI серый SKIP
- [x] Progress = pass / (pass + fail + pending), skip исключён
- [x] Jest 85 тестов
- [x] Документация

#### История
- 2026-08-03 — PLAN.md текущая задача, реализация, DONE

---

## Завершённые

См. `DONE.md`
