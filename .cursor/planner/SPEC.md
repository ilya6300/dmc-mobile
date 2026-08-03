# Техническая спецификация

> Заполняется **Architect** на основе `PLAN.md` и `TASKS.md`.
> **Разработчик** работает по этому документу.
> Только **Orchestrator** вносит изменения (Architect готовит текст и возвращает Orchestrator).

## Статус

`Approved`

---

## Текущая задача

- **ID:** TASK-007
- **Название:** Scroll 2x + нейтральный статус «уже верифицирован»
- **Исполнитель:** React Native Developer

### Scroll

- `REPORT_SCROLL_MAX_HEIGHT`: `height * 1.1`, max 1040 (было 0.55 / 520)
- `panel.maxHeight`: 92%

### Статус skip

- `reportManager.skipStep(stepId, message, detail?)` — status `skip`
- Сериализация: `markAlreadySerializedSkip` → `skipStep`, не `failStep`
- UI: серый SKIP, `computeStepsSummary` — progress без skip

---

## Предыдущая задача (TASK-006)

- **ID:** TASK-006
- **Название:** Overlay UI v2 + index_scan + настройки
- **Исполнитель:** React Native Developer

**Зависимости:** TASK-003, TASK-004.

### UI overlay v2

- Компоненты: `SummaryCard`, `TestCard`, `CounterTable`, `ErrorDetailCard`, `CollapsibleSection`
- Утилиты: `ui/utils/stepPresentation.js`, `ui/utils/copyText.js`
- Группировка шагов по `testCaseId`, фильтры, поиск, ProgressBar в Summary
- Парсинг counter-assert из `message`/`errorDetail` для таблицы Expected/UI/DB

### index_scan

- `dmInfoTestCase` вызывает `resetIndexScan()` после завершения сценария
- Сценарии сериализации **не** сбрасывают `index_scan` в подготовке
- Runner: сброс при запуске без dm-info (без изменений)

### Настройки

- Кнопка «Выйти из настроек» удалена; выход через ← в шапке

---

## Предыдущая задача (TASK-002..005)

- **ID:** TASK-002
- **Название:** Архитектура модуля автоматического тестирования
- **Исполнитель:** React Native Developer (TASK-003..005)

**Зависимости:** TASK-001 (удаление мёртвого кода `auto_test_*`) должна быть завершена до начала разработки по этой спецификации.

---

## Обзор решения

Проектируется **dev-only** расширяемый модуль автоматического тестирования в `components/service/autoTest/`. Модуль не входит в production-сборку, активируется через флаг в собственном MobX Store (не через настройки приложения) и отображает **overlay-панель** поверх всего UI.

Архитектура разделена на независимые подсистемы:

| Подсистема | Назначение |
|---|---|
| **AutoTest Store** | Состояние прогона, `autoTestData`, флаги overlay, реестр scan-handler |
| **Data Loader** | Загрузка кодов и задания с DMC-сервера |
| **Navigation Driver** | Программная навигация без прямого доступа test case к роутеру |
| **Scanner Driver** | Независимый псевдоскан (не `components/test/*`) |
| **Assertion Engine** | Универсальные проверки UI, Store, API-результатов |
| **Report Manager** | Журнал шагов + детальный лог ошибок |
| **AutoTest Runner** | Оркестрация шагов и жизненный цикл прогона |
| **Test Case Registry** | Регистрация сценариев без изменения ядра |

**MVP:** один end-to-end сценарий — «Информация по коду» (DMInfo), 3 псевдосканирования с интервалом 4 с. Сериализация и остальные экраны — вне scope.

**Согласованные ограничения:**
- Не использовать `components/test/*` (Scanner Driver — отдельный слой).
- Реальное задание на DMC-сервере; `taskid` задаётся в store модуля.
- Переиспользовать каталог `components/service/autoTest/` после cleanup TASK-001.
- `PROJECT_DOCS.md` обновляется после TASK-001 (не в scope TASK-002).
- **Запрещено изменять существующие методы `api.request.jsx`** (`allDMinTask`, `getAllTasks`, `getTask` и др.) — только вызов как есть из нового модуля. Подмена и рефакторинг работающего API-кода вне scope.
- Интервал между повторными сканами: **4 секунды** (`scanIntervalMs: 4000`) — чтобы визуально видеть результат на экране.

---

## Структура файлов `components/service/autoTest/`

После TASK-001 (удаление старых `state_autotest_*`, `TestComponent.jsx`) создаётся следующая структура:

```
components/service/autoTest/
├── store/
│   └── autoTestStore.jsx          # MobX store: autoTestData, флаги, scan-handler registry
├── data/
│   ├── autoTestApi.jsx            # Собственные HTTP-запросы модуля (без правок api.request.jsx)
│   └── dataLoader.jsx             # Загрузка list_dm, task, counters
├── drivers/
│   ├── navigationDriver.jsx       # Обёртка над routing.navigate
│   └── scannerDriver.jsx          # Псевдоскан через state_scan_code
├── engine/
│   ├── assertionEngine.jsx        # Универсальные assert-функции
│   └── reportManager.jsx          # Журнал шагов, детальный лог
├── runner/
│   └── autoTestRunner.jsx         # Оркестрация прогона
├── cases/
│   ├── testCaseRegistry.jsx       # Реестр и контракт test case
│   └── dmInfoTestCase.jsx         # MVP: «Информация по коду»
├── ui/
│   └── AutoTestOverlay.jsx        # Overlay-панель управления и отчёт
└── utils/
    ├── constants.js               # SCAN_INTERVAL_MS, ROUTES, GS1_SEPARATOR
    └── gs1CodeBuilder.js          # Сборка code из полей ответа API
```

**Точки интеграции в production-код (минимальные):**

| Файл | Изменение |
|---|---|
| `App.jsx` | Условный рендер `<AutoTestOverlay />` при `__DEV__ && autoTestStore.moduleEnabled` |
| `components/scanning/DMInfo.jsx` | Регистрация/снятие scan-handler при mount/unmount (2 вызова store) |

**Не изменять:** `components/test/*`, настройки приложения (`Setting.jsx`), **сигнатуры и реализацию существующих методов `api.request.jsx`**.

**TASK-001 (cleanup):** в `api.request.jsx` допускается только удаление мёртвого кода (`getDmInTask`, imports `auto_test_*`) — не изменение работающих методов.

---

## Схема `autoTestData`

```javascript
autoTestData = {
  taskid: number,              // ID реального задания на DMC-сервере
  task: null | object,         // Полный объект задания из getTask(taskid)
  counters: {
    dm: {
      verified: number,
      printed: number,         // если отсутствует в task.count — 0
      defects: number,
    },
    level_0: { verified, printed, defects } | undefined,  // из task.aggregates[0]
    level_1: { verified, printed, defects } | undefined,  // из task.aggregates[1]
    level_2: { verified, printed, defects } | undefined,  // из task.aggregates[2]
  },
  list_dm: [
    {
      code: string,            // dm + GS1 separator + dm_tail (см. Data Loader)
      status: number,          // статус КМ из API
      aggregate: false,        // для MVP — только штучные коды
    },
  ],
  list_aggregate: [
    {
      code_dm: string,         // unit_id агрегата (для будущих сценариев)
      level: number,
    },
  ],
  index_scan: 0,               // текущий индекс в list_dm; инкремент после каждого скана
}
```

**Начальное значение:** `createInitialAutoTestData(taskid)` — factory в `autoTestStore.jsx`, все поля сброшены, `task = null`, `list_dm = []`, `index_scan = 0`.

**Конфигурация `taskid` для MVP:** константа или поле в `autoTestStore.config.taskid` (ввод в overlay UI). Не хранить в `async_state` / настройках приложения.

---

## Подсистемы

### 1. AutoTest Store (`store/autoTestStore.jsx`)

MobX store (`makeAutoObservable`).

**Состояние:**

```javascript
{
  moduleEnabled: false,        // главный флаг dev-модуля (вкл/выкл overlay)
  runStatus: 'idle',           // idle | loading | running | completed | failed | stopped
  autoTestData: { ... },       // см. схему выше
  config: {
    taskid: number,            // тестовое задание на сервере
    scanIntervalMs: 4000,      // интервал между сканами в DMInfo case
    scanCount: 3,              // количество сканов в DMInfo case
  },
  _scanHandler: null,          // зарегистрированный handler (requestDm из DMInfo)
  _scanHandlerPromise: null,   // Promise завершения текущего скана
  lastScanResult: null,        // последний result для assert (из DMInfo)
}
```

**Методы:**

| Метод | Описание |
|---|---|
| `setModuleEnabled(bool)` | Вкл/выкл модуль и overlay |
| `reset()` | Сброс прогона и autoTestData |
| `registerScanHandler(handler)` | DMInfo регистрирует `requestDm` при mount |
| `unregisterScanHandler()` | Снятие при unmount DMInfo |
| `triggerScan(rawCode)` | ScannerDriver → `state_scan_code.scaningCode` → handler; возвращает Promise |
| `incrementIndexScan()` | `index_scan++` |
| `setAutoTestData(partial)` | Частичное обновление autoTestData |
| `setLastScanResult(result)` | Сохранение result для assert |

**Обоснование scan-handler registry:** `requestDm` — внутренняя функция `DMInfo.jsx`, вынос в shared-слой не требуется для MVP. Минимальная связь: DMInfo при mount вызывает `registerScanHandler(requestDm)`, при unmount — `unregisterScanHandler()`. Test case и Scanner Driver работают только через store, не импортируют DMInfo.

### 2. Data Loader (`data/dataLoader.jsx`)

**Последовательность загрузки:**

#### Шаг 1 — Список КМ задания

```javascript
const dmList = await autoTestApi.fetchDmListByTaskId(autoTestData.taskid);
```

> **Важно:** существующий `apiRequest.allDMinTask()` **не изменяется** — он привязан к `stateDebug.test_taskid` и используется `components/test/*`. Модуль автотестирования реализует **собственный запрос** в `data/autoTestApi.jsx` через `req` из `api.config.jsx`:
>
> `GET dm/?size=6000&number=0&taskid=${taskid}` → `res.data.data.response`
>
> (тот же endpoint, что у `allDMinTask`, но с `taskid` из `autoTestData`).

**Маппинг ответа в `list_dm`:**

Для каждого элемента `item` массива `response`:

```javascript
const tail = buildDmTail(item);  // utils/gs1CodeBuilder.js
const code = `${item.dm}${tail ? GS1_SEPARATOR + tail : ''}`;

list_dm.push({
  code,
  status: item.status,
  aggregate: false,  // MVP: фильтровать item.aggregate === null || item.aggregate === ''
});
```

**`buildDmTail(item)` — приоритет полей (по аналогии с `auto_test_state.jsx:138–146`):**

1. Если `item.dm_tail` непустой → использовать `item.dm_tail`
2. Иначе если `item.dm_93` непустой → `item.dm_93`
3. Иначе если `item.dm_91` и `item.dm_92` непустые → `` `${item.dm_91}${GS1_SEPARATOR}${item.dm_92}` ``
4. Иначе → пустая строка

`GS1_SEPARATOR` = символ ASCII 29 (`\x1D`) — тот же разделитель, что используется в проекте (см. `state_scan_code.jsx`, `state_aggregation.jsx`).

#### Шаг 2 — Информация о задании

```javascript
const task = await apiRequest.getTask(autoTestData.taskid);
autoTestData.task = task;
```

**Вызов существующего метода без изменений.** `getTask` уже реализован в `api.request.jsx` и возвращает полный объект задания (`count`, `aggregates`, `product`, `mandate`). Data Loader **только вызывает** его — сигнатуру и тело метода не трогаем.

| Метод | Использование в модуле автотестов |
|---|---|
| `apiRequest.getTask(taskid)` | **Вызываем как есть** — загрузка одного задания по ID |
| `apiRequest.getAllTasks(...)` | Не используем в MVP (возвращает массив по фильтру, не по taskid) |
| `apiRequest.allDMinTask()` | **Не используем** — привязан к `stateDebug`; вместо него `autoTestApi.fetchDmListByTaskId` |

#### Шаг 3 — Формирование `counters`

```javascript
counters.dm = {
  verified: task.count?.verified ?? 0,
  printed: task.count?.printed ?? 0,
  defects: task.count?.defects ?? 0,
};

// Для level_0..2 — если task.aggregates[key] существует:
counters[`level_${key}`] = {
  verified: task.aggregates[key]?.verified ?? 0,
  printed: task.aggregates[key]?.printed ?? 0,
  defects: task.aggregates[key]?.defects ?? 0,
};
```

#### Шаг 4 — `list_aggregate` (заготовка, не используется в MVP DMInfo)

```javascript
const aggregates = await apiRequest.getAllAggregatesInTask(taskid);
list_aggregate = aggregates.map(a => ({ code_dm: a.unit_id, level: a.level }));
```

**Ошибки загрузки:** при пустом `list_dm` или `task === undefined` — `runStatus = 'failed'`, запись в Report Manager с детальным логом.

### 3. Navigation Driver (`drivers/navigationDriver.jsx`)

Единая точка навигации для test cases.

```javascript
class NavigationDriver {
  navigateTo(path) {
    routing.navigate(path);  // components/service/routing/routing.jsx
  }

  isActive(path) {
    return routing.pages.find(p => p.path === path && p.active) !== undefined;
  }

  waitForRoute(path, timeoutMs = 5000) {
    // polling routing.pages до active или timeout
  }
}
```

**Маршрут DMInfo:** `path = 'info'` (подтверждено в `routing.jsx:11` и `App.jsx`).

Test case **не вызывает** `routing` напрямую — только через NavigationDriver.

### 4. Scanner Driver (`drivers/scannerDriver.jsx`)

Независимый слой псевдосканирования. **Не импортирует** `components/test/*`.

```javascript
class ScannerDriver {
  async scan(rawCode) {
    // 1. Убедиться state.scan_allowed === true (иначе wait/retry)
    // 2. autoTestStore.triggerScan(rawCode)
    //    → state_scan_code.scaningCode(rawCode)
    //    → registered scan handler (requestDm)
    // 3. Дождаться завершения Promise handler
  }
}
```

**Формат входа:** `rawCode` = `autoTestData.list_dm[index_scan].code` (полная строка штрихкода с GS1-хвостом).

**Формат для handler:** объект `{ dm, tail, all_dm, fnc1 }` — результат `state_scan_code.scaningCode()`. `requestDm` ожидает `dm_id.dm`.

### 5. Assertion Engine (`engine/assertionEngine.jsx`)

Универсальные функции проверки. Каждая возвращает `{ pass: boolean, message: string, detail?: string }`.

| Функция | Назначение |
|---|---|
| `assertEqual(actual, expected, label)` | Строгое сравнение |
| `assertNotEmpty(value, label)` | `value !== '' && value !== 0 && value != null` |
| `assertRouteActive(path)` | NavigationDriver.isActive(path) |
| `assertDmInfoResult(result, task, listDmItem)` | Специализированная проверка DMInfo |
| `formatDate(iso)` | `new Date(iso).toLocaleDateString()` — **тот же формат, что DMInfo** |
| `normalizeDmCode(rawCode)` | `state_scan_code.scaningCode(rawCode).dm` |

### 6. Report Manager (`engine/reportManager.jsx`)

**Структура записи шага:**

```javascript
{
  id: number,
  testCaseId: string,          // 'dm-info'
  stepName: string,            // «Сканирование кода», «Переход на роутер», ...
  status: 'pending' | 'pass' | 'fail' | 'skip',
  message: string,             // краткий результат
  timestamp: number,
  durationMs: number,
  errorDetail: string | null,  // полный лог при fail
}
```

**UI-флаги:** `showErrorDetail`, `selectedErrorStepId`.

**Методы:** `startStep(name)`, `passStep(id, message)`, `failStep(id, message, detail)`, `toggleErrorDetail(stepId)`, `backToSummary()`.

### 7. AutoTest Runner (`runner/autoTestRunner.jsx`)

Оркестрация: Data Loader → test cases из registry → обновление `runStatus`.

**Context для test case:** `{ store, navigation, scanner, assert, report, delay }`.

### 8. Test Case Registry (`cases/testCaseRegistry.jsx`)

**Контракт:** `{ id, name, preconditions(ctx), run(ctx) }`.

MVP: зарегистрирован только `dmInfoTestCase`. Добавление нового сценария = новый файл + `registerTestCase()` — **без изменения Runner**.

---

## Стратегия dev-only gating

| Уровень | Механизм | Описание |
|---|---|---|
| 1. Сборка | `__DEV__` | В `App.jsx`: overlay только при `__DEV__ === true` |
| 2. Runtime | `autoTestStore.moduleEnabled` | По умолчанию `false`; включается в overlay |
| 3. Изоляция | Нет импортов из `components/test/*` | Scanner Driver независим |
| 4. API | `autoTestApi` внутри модуля | Собственные запросы; `api.request.jsx` не меняется |

```javascript
{__DEV__ && autoTestStore.moduleEnabled ? <AutoTestOverlay /> : null}
```

---

## UI Overlay (`ui/AutoTestOverlay.jsx`)

**Позиционирование:** `position: 'absolute'`, `zIndex: 9999`, поверх всего UI.

| Элемент | Описание |
|---|---|
| Header | `taskid`, статус прогона, кнопки Start / Stop / Вкл·Выкл |
| Поле ввода | `taskid` (число) — перед запуском |
| Body (summary) | Скроллируемый журнал шагов: «Шаг — результат» |
| Body (detail) | Полный `errorDetail` выбранного шага |
| Footer | Кнопка «Назад к результатам» при `showErrorDetail === true` |

**Поведение:**
- Клик по шагу со `status === 'fail'` → детальный лог
- Кнопка «Назад» → возврат к журналу

---

## Test case: «Информация по коду» (`cases/dmInfoTestCase.jsx`)

### Предусловия

- `autoTestData.list_dm.length > 0` (после Data Loader)
- Сервер доступен (`state.server_status === 200`)
- `autoTestStore.config.taskid` задан

### Пошаговый сценарий

| # | Шаг | Действие | Assert / Report |
|---|---|---|---|
| 0 | Загрузка данных | Data Loader (в Runner) | `list_dm.length > 0` |
| 1 | Переход на экран | `navigation.navigateTo('info')` + `waitForRoute('info')` | `assertRouteActive('info')` |
| 2 | Проверка рендера DMInfo | ожидание scan-handler | `_scanHandler !== null` |
| 3a–3c | Псевдоскан × 3 | `scanner.scan(list_dm[index_scan].code)` → assert → `incrementIndexScan()` → `delay(4000)` | см. таблицу assert |

### Assert для `aggregate = false` (каждый из 3 сканов)

| Поле `result` | Ожидание | Примечание |
|---|---|---|
| `code` | `=== normalizeDmCode(list_dm[index_scan].code)` | DMInfo: `barcode.code = dm.dm` (без хвоста) |
| `gtin` | `=== task.product.gtin` | |
| `production` | `=== task.product.name` | из `getGtin` внутри requestDm |
| `status` | `!== '' && !== 0` | локализованная строка |
| `dateProduction` | `=== formatDate(task.mandate)` | |
| `dateSer` | при scandate: `=== formatDate(dm.scandate)` | иначе `''` |
| `emission_date` | при emission_date: `=== formatDate(dm.emission_date)` | |
| `task` | `=== task.taskid` | |
| `date_task` | `=== formatDate(task.taskdate)` | |
| `status_task` | непустая строка | |
| `aggregate` | `=== 'Не в агрегате'` | когда `dm.aggregate === null` |

**Фильтр кодов для MVP:** элементы `list_dm` с `aggregate === false` и `status` не в `[50, 70, 75]`.

**Интервал:** `scanIntervalMs = 4000`.

---

## Таблица API

### Существующие методы `api.request.jsx` (только вызов, без изменений)

| Метод | Использование в модуле автотестов |
|---|---|
| `getTask(taskid)` | **Да** — шаг 2 Data Loader |
| `getAllAggregatesInTask(taskid)` | Опционально — шаг 4 (`list_aggregate`, не MVP DMInfo) |
| `allDMinTask()` | **Нет** — не менять; для test/debug остаётся в `components/test/*` |
| `getAllTasks(...)` | **Нет** — не подходит для загрузки по taskid |
| `dmInfo`, `getGtin` | Косвенно — вызываются внутри `requestDm` в DMInfo |

### Новые методы модуля (`data/autoTestApi.jsx`)

| Метод | Реализация |
|---|---|
| `fetchDmListByTaskId(taskid, size = 6000, number = 0)` | `req(\`dm/?size=${size}&number=${number}&taskid=${taskid}\`)` → `res.data.data.response` |

Импорт: `import { req } from '../../api/api.config'` (или эквивалентный относительный путь).

---

## Изменяемые файлы и компоненты

| Файл / компонент | Действие | Комментарий |
|---|---|---|
| `components/service/autoTest/**` | создать | Новая архитектура |
| Старые `auto_test_*`, `state_autotest_*` | удалить | TASK-001 |
| `components/service/api/api.request.jsx` | изменить (TASK-001) | Только cleanup: удалить мёртвый `getDmInTask` и imports `auto_test_*`. **Работающие методы не трогать.** |
| `components/service/autoTest/data/autoTestApi.jsx` | создать | Собственный запрос списка КМ по taskid |
| `components/scanning/DMInfo.jsx` | изменить | register/unregister scan-handler; `setLastScanResult` |
| `components/scanning/ResultComponent.jsx` | изменить | убрать auto-close через `auto_test_state` |
| `App.jsx` | изменить | условный рендер `AutoTestOverlay` |
| `PROJECT_DOCS.md` | изменить | после TASK-001 |

---

## Архитектурные решения

1. **Scan Handler Registry** — DMInfo регистрирует `requestDm` при mount (минимальный diff, без рефакторинга DMInfo).
2. **Navigation через Driver** — `routing.navigate('info')`, без прямого вызова из test case.
3. **Scanner Driver через `state_scan_code.scaningCode`** — тот же путь, что `BroadcastReceiverScaner`.
4. **`getTask` — только вызов из Data Loader** — существующий метод не меняется; `getAllTasks` в модуле не используется.
5. **`autoTestApi` для списка КМ** — собственный HTTP-слой модуля вместо модификации `allDMinTask`.
6. **`taskid` в store модуля** — ввод через overlay UI, не в настройках приложения.

---

## Риски

| Риск | Вероятность | Митигация |
|---|---|---|
| Связанность с `requestDm` | Средняя | Registry + `setLastScanResult`; assert через `normalizeDmCode` |
| Загрузка КМ по taskid | Средняя | Собственный `autoTestApi.fetchDmListByTaskId`; `allDMinTask` не трогаем |
| Формат дат (локаль) | Средняя | `formatDate()` — тот же вызов, что в DMInfo |
| `scan_allowed` блокирует скан | Средняя | Scanner Driver: waitUntil перед сканом |
| Код с GS1-хвостом vs `result.code` | Высокая | Assert: `normalizeDmCode` vs `result.code` |
| Production leak | Низкая | `__DEV__` + `moduleEnabled` default false |

---

## Последовательность реализации

1. TASK-001 — cleanup, `PROJECT_DOCS.md`
2. Store + constants
3. `autoTestApi.jsx` — собственный запрос списка КМ
4. Data Loader + gs1CodeBuilder
5. Report Manager
6. Assertion Engine
7. Navigation Driver + Scanner Driver
8. Test Case Registry + dmInfoTestCase
9. AutoTest Runner
10. AutoTestOverlay + App.jsx
11. Интеграция DMInfo
12. Ручная проверка на реальном `taskid`
13. Jest-тесты (Test Writer)

---

## Документация

- @docs `.cursor/planner/PLAN.md`
- @docs `PROJECT_DOCS.md`
- @docs `components/service/routing/routing.jsx`
- @docs `components/service/state/state_scan_code.jsx`
- @docs `components/scanning/DMInfo.jsx`
- @docs `components/scanning/ResultComponent.jsx`
- @docs `components/service/api/api.request.jsx`
- @web https://mobx.js.org/README.html
- @web https://jestjs.io/docs/getting-started
- @web https://callstack.github.io/react-native-testing-library/

---

## История

- 2026-07-29 — подготовлено Architect для TASK-002 (статус In Review)
- 2026-07-29 — уточнение пользователя: интервал сканов 4 с; запрет изменений `api.request.jsx`; `autoTestApi` для загрузки КМ; `getTask` только вызов
