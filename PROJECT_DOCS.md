# DMC Mobile — документация проекта

> Версия приложения: **1.4.26** (`components/service/state/state_version.jsx`)  
> Платформа: **React Native 0.81.4, только Android**  
> Назначение: мобильный клиент для системы маркировки **DMC** (Data Matrix Codes) на ТСД и смартфонах

### Политика платформы

**Разработка под iOS запрещена.** Проект поддерживает только Android (ТСД и смартфоны). Папка `ios/` — артефакт шаблона React Native CLI, в работе не используется и исключена из индексации Cursor (`.cursorignore`). Не вносить изменения в `ios/`, не запускать `npm run ios`, не настраивать CocoaPods/Xcode.

---

## 1. Обзор

**DMC Mobile** — приложение для работы с маркированной продукцией на складе/линии производства. Подключается к серверу DMC по HTTP API и выполняет операции:

- сканирование и просмотр информации по кодам (DataMatrix, SSCC, GS1);
- сериализация (выполнение заданий на нанесение/учёт кодов);
- агрегация (сбор, проверка, изменение агрегатов разных уровней);
- работа с наборами (KITU);
- отбраковка кодов;
- повторная печать этикеток и печать вложений;
- интеграция с ЦРПТ (статусы кодов);
- обмен с 1С (опционально);
- диагностика сети и лицензирование.

Приложение ориентировано на **Android-ТСД** (MINDEO D60, АТОЛ Smart M20 и др.) с аппаратным сканером через Android Broadcast Intent, а также поддерживает сканирование через камеру смартфона.

---

## 2. Структура проекта

```
dmc-mobile/
├── App.jsx                    # Точка входа UI: инициализация, роутинг, меню
├── index.js                   # Регистрация компонента в AppRegistry
├── app.json                   # Имя приложения: dmc_mobile
├── package.json
├── babel.config.js
├── tsconfig.json
│
├── android/                   # Нативный Android-проект (Gradle, Kotlin)
│   └── app/src/main/
│       ├── AndroidManifest.xml
│       └── java/com/dmc_mobile/   # MainActivity, MainApplication
│
├── components/                # Вся бизнес-логика и UI
│   ├── ConteinerApp.jsx       # Оболочка: хедер, модалки, индикаторы портов
│   ├── menu/                  # Боковое меню навигации
│   │
│   ├── scanning/              # Сканирование: камера, broadcast, разбор кодов
│   │   ├── QRScan.tsx         # Камера (react-native-vision-camera)
│   │   ├── BroadcastReceiverScaner.jsx
│   │   ├── DMInfo.jsx         # «Информация по коду»
│   │   └── CheckStructureDM.jsx
│   │
│   ├── tasks/                 # Сериализация
│   ├── agregation/            # Агрегация (сбор, проверка, патч, скорость)
│   ├── sets/                  # Наборы (KITU)
│   ├── printing/              # Повтор печати, печать вложений
│   ├── defect/                # Отбраковка
│   ├── write_off/             # Списание
│   ├── setting/               # Настройки приложения
│   ├── device/                # Инфо устройства, загрузка, диагностика сети
│   ├── debug/                 # Страница логирования
│   ├── 1c/                    # Обмен с 1С
│   ├── version/               # История версий
│   ├── error/                 # Экраны ошибок (лицензия)
│   │
│   ├── UI/                    # Переиспользуемые UI-компоненты
│   │   ├── buttons/
│   │   ├── modal/
│   │   ├── input/
│   │   ├── selects/
│   │   └── wrappes/
│   │
│   ├── service/               # Сервисный слой
│   │   ├── api/               # HTTP-клиенты и запросы к DMC/1С
│   │   ├── state/             # MobX-сторы (состояние приложения)
│   │   ├── routing/           # Кастомный роутинг (без React Navigation stack)
│   │   ├── utils/             # Утилиты (фильтры, даты, задачи)
│   │   ├── autoTest/          # Dev-only модуль автоматического тестирования
│   │   └── service_components/ # Служебные компоненты (лицензия, экспорт)
│   │
│   ├── modules/
│   │   └── react-native-broadcast-receiver/  # Локальный нативный модуль сканера
│   │
│   ├── test/                  # Тестовые/отладочные компоненты (AutoScan)
│   └── images/                # Иконки
│
├── style/                     # Глобальные стили
│   ├── var_style.js           # Цвета, константы
│   └── PublicCss.js
│
└── __tests__/                 # Jest-тесты
```

---

## 3. Логика работы

### 3.1. Жизненный цикл приложения (`App.jsx`)

При старте выполняется последовательная инициализация:

```
1. Загрузка log_ID из AsyncStorage
2. Получение Android ID устройства → state.device_id
3. Инициализация FileLogger (логи в Download/dmc/log_ver_{id}_{version}/)
4. Задержка 500 мс
5. async_state.checkSettings() — загрузка всех настроек из AsyncStorage
6. apiRequest.getHandOverClientID() — проверка лицензии
7. getStartPage() — ping сервера, получение info, выбор стартовой страницы
8. state_template.getListTemplates() — свободные шаблоны печати
9. state_printing.getListPrinter() — свободные принтеры
10. apiRequest.listCrptProductions() — список продукции ЦРПТ
```

**Проверка сервера при старте:**
- Если `server === '0.0.0.0'` → переход в настройки с сообщением
- Если ping неуспешен → переход на `diag_net` (диагностика сети)
- Если ping успешен → загрузка `serverInfo`, выбор стартовой страницы из `state_funcional.collectionMenu`

**Стартовая страница:** при первом запуске показывается `SelectStartPage` для выбора экрана по умолчанию (сохраняется в AsyncStorage как `start_page`).

### 3.2. Навигация

Используется **кастомный MobX-роутер** (`components/service/routing/routing.jsx`), а не полноценный React Navigation stack. Список страниц хранится в `routing.pages[]`, активная страница — `active: true`.

Переключение: `routing.navigate('path')` → `App.jsx` рендерит соответствующий компонент по условию `routing.pages.find(p => p.path === '...' && p.active)`.

**Меню** (`components/menu/Menu.jsx`) открывается кнопкой в хедере. Подменю для агрегации и наборов (`aggregateMenu`, `setsMenu`).

| path | Название | Компонент |
|------|----------|-----------|
| `info` | Информация по коду | `DMInfo` |
| `tasks` | Сериализация | `Tasks` |
| `defect` | Отбраковка | `DefectComponent` |
| `printing` | Повтор печати | `RePrinting` |
| `attachments` | Печать вложений | `PrintingAttachments` |
| `agregationNew` | Сбор агрегата | `AgregationStart` |
| `agregationPatch` | Изменить агрегат | `AgregationStart` |
| `agregationCheck` | Проверить агрегат | `AgregationStart` |
| `agregationCheckSpeed` | Быстрое изменение | `AgregationStart` |
| `agregationAttach` | Проверка вложений | `CheckAttach` |
| `setsNew` / `setsCheck` / `setsPatch` | Наборы | `SetsStart` |
| `setting` | Настройки | `Setting` |
| `debug` | Логирование | `DebugPage` |
| `diag_net` | Диагностика сети | `DiagnosticNet` |
| `write_off` | Списание | `WriteOff` |
| `_1с` | 1С обмен | `Component1C` |

### 3.3. Управление состоянием (MobX)

Все сторы — singleton-классы с `makeAutoObservable`, экспортируются как `export default new ClassName()`.

| Стор | Файл | Назначение |
|------|------|------------|
| `state` | `state.jsx` | Глобальное UI-состояние, ping, модалки, device_id, лицензия |
| `async_state` | `async_state.jsx` | Настройки из AsyncStorage, URL серверов |
| `routing` | `routing.jsx` | Активная страница |
| `state_funcional` | `state_funcional.jsx` | Стартовая страница, меню |
| `state_aggregation` | `state_aggregation.jsx` | Логика агрегации (крупнейший стор) |
| `state_sets` | `state_sets.jsx` | Логика наборов |
| `state_scan_code` | `state_scan_code.jsx` | Парсинг и нормализация отсканированных кодов |
| `state_structure_dm` | `state_structure_dm.js` | Разбор структуры DataMatrix/GS1 |
| `state_variable` | `state_variable.jsx` | Переменные для шаблонов печати |
| `state_template` | `state_template.jsx` | Шаблоны этикеток |
| `state_printing` | `state_printing.jsx` | Принтеры |
| `state_task` | `state_task.jsx` | Текущее задание сериализации |
| `state_status` | `state_status.jsx` | Статусы кодов |
| `state_debug` | `state_debug.jsx` | Отладочные логи, тайминги запросов |
| `state_diagostik` | `state_diagostik.jsx` | Диагностика сети |
| `state_version` | `state_version.jsx` | Версия приложения и changelog |
| `state_broadcast` | `state_broadcast.jsx` | Конфиг broadcast-сканера |
| `audio_state` | `audio_state.jsx` | Звуковые сигналы ошибок |
| `state_write_off` | `state_write_off.jsx` | Списание |
| `state_1c` | `state_1c.jsx` | 1С обмен |
| `autoTestStore` | `components/service/autoTest/store/autoTestStore.js` | Dev-only модуль автотестирования (overlay) |

Компоненты оборачиваются в `observer()` из `mobx-react-lite` для реактивности.

### 3.4. Сканирование кодов

Два режима (настройка `async_state.scan_camera`):

1. **Broadcast (ТСД)** — `BroadcastReceiverScaner.jsx`:
   - Локальный модуль `react-native-broadcast-receiver`
   - Конфиг intent'ов из `state_broadcast.broadcast_data`
   - Данные → `state_scan_code.scaningCode(value)` → callback `scanFunc`

2. **Камера (смартфон)** — `QRScan.tsx`:
   - `react-native-vision-camera` + `useCodeScanner`
   - Типы: `qr`, `ean-13`, `data-matrix`, `code-128`
   - Режимы: ручной (`ScanBtn`) и авто (`async_state.auto_camera`)

`state_scan_code` выполняет:
- нормализацию SSCC (лидирующие нули);
- обработку FNC1 (символ GS1 `\x1D`);
- определение типографских кодов;
- делегирование в `state_structure_dm` для разбора GS1.

### 3.5. API и серверная интеграция

**Базовые URL** (формируются в `async_state`):

| Клиент | URL | Порт | Назначение |
|--------|-----|------|------------|
| `req` | `http://{server}:{port}/api/v2/` | 8025 (default) | Основной API DMC |
| `reqWithoutV2` | `http://{server}:{port}/` | 8025 | Эндпоинты без /v2 (info) |
| `reqAggr` | `http://{server}:{port+1}/api/v2/` | 8026 | API агрегации |
| `reqPrinter` | `http://{server}:{port_print}/api/v1/` | 8033 (default) | Станция печати |
| `req1C` | `http://{_1с_url}:{_1с_port}/{bd}/hs/mobile/v1/` | настраивается | 1С HTTP-сервис |

**Заголовки запросов:**
- `dmc-client-type: TSD`
- `dmc-client-id: {Android ID}`

**Повторы:** `axios-retry` — до 3 повторов при сетевых ошибках (таймаут 3 с).

**Основной класс запросов:** `apiRequest` (`components/service/api/api.request.jsx`) — ~1700 строк методов:
- `dmInfo`, `getAllTasks`, `getPrintTemplatesList`
- операции агрегации, сериализации, печати
- `crptStatus` — статус кода в ЦРПТ
- `getHandOverClientID` — лицензирование
- и др.

**Индикаторы в хедере:** мониторинг портов 8025, 8026, 8033 — среднее время последних 10 запросов (зелёный <150 мс, оранжевый 150–300, красный >300 или нет сети).

### 3.6. Ключевые бизнес-процессы

#### Сериализация (`components/tasks/`)
1. Загрузка заданий со статусами 6, 7 (готов к сериализации / в процессе)
2. Выбор задания → `TaskStart` → `Serialization`
3. Сканирование кодов, верификация, печать
4. Опциональная агрегация 0/1 уровня в процессе сериализации
5. Завершение задания

#### Агрегация (`components/agregation/`)
Режимы через `state_aggregation.setTypeAggregation()`:
- `new` — сбор нового агрегата
- `check` — проверка агрегата
- `patch` — изменение (добавление/изъятие кодов)
- `speed` — быстрое изменение

Поддержка: многоуровневая агрегация (0, 1, 2), SSCC, типографские коды, весовые агрегаты, контрольная печать.

#### Наборы (`components/sets/`)
- `new` — сбор набора
- `check` — проверка
- `patch` — изменение

#### Отбраковка (`components/defect/`)
Сканирование кода → отбраковка с учётом статуса и вложенности в агрегат.

#### Печать (`components/printing/`)
- Повтор печати по коду
- Печать вложений агрегата
- Выбор свободного принтера/шаблона (настройки `printer_free`, `template_free`)

### 3.7. Персистентность настроек

`AsyncStorage` через `async_state.getStoreData()` / `getStoreDataStart()`.

Ключевые настройки:
- `server`, `port` (8025), `port_print_station` (8033)
- `scan_camera`, `auto_camera`, `black_theme`, `mode_theme`
- `aggr_tipografiya` — типографские коды агрегата
- `control_print_aggregation`, `control_print_sets`
- `check_structure_dm` — проверка структуры GS1
- `debug_mode`, `start_page`, `log_ID`
- настройки 1С: `_1с_url`, `_1с_port`, `_1с_login`, `_1с_password`

### 3.8. Логирование

- **FileLogger** (`react-native-file-logger`) — файлы в `Download/dmc/log_ver_{log_ID}_{version}/`
- Формат: московское время `[YYYY-MM-DD HH:mm:ss] [LEVEL] message`
- Макс. размер файла: 10 МБ, до 10 файлов, daily rolling
- **state_debug** — последние 10 API-запросов с таймингами (страница «Логирование»)

### 3.9. Лицензирование

- `apiRequest.getHandOverClientID()` при старте
- `CheckLicensing` — фоновая проверка каждый час
- `state.subscriptionType`: 0 — нет лицензии, 1 — стандарт
- Некоторые страницы требуют `subscription: 1` в `routing.pages`

---

## 4. Используемые технологии

| Категория | Технология |
|-----------|------------|
| Фреймворк | React Native 0.81.4 |
| UI | React 19.1.0, JSX/TSX |
| Состояние | MobX 6 + mobx-react-lite |
| HTTP | Axios + axios-retry |
| Хранилище | AsyncStorage |
| Навигация | Кастомный MobX-роутер (React Navigation подключён, но stack не используется в App) |
| Сканирование | react-native-vision-camera, локальный broadcast-receiver |
| Криптография | react-native-quick-crypto (хеши) |
| Логи | react-native-file-logger, react-native-fs |
| Звук | react-native-sound-player |
| Натив | Kotlin (Android) |
| Сборка | Gradle 8.x (Android) |
| Язык | JavaScript (основной), TypeScript (отдельные файлы: QRScan.tsx, broadcast-receiver) |
| Тесты | Jest |
| Линтер | ESLint (@react-native/eslint-config) |
| Node | >= 20 |

---

## 5. Библиотеки из package.json

### 5.1. Production dependencies

| Пакет | Версия | Назначение в проекте |
|-------|--------|---------------------|
| `react` | 19.1.0 | UI-фреймворк |
| `react-native` | 0.81.4 | Мобильная платформа |
| `mobx-react` | ^9.2.1 | Связка MobX с React (legacy, частично) |
| `mobx-react-lite` | ^4.1.1 | `observer()` для функциональных компонентов |
| `@react-navigation/native` | ^7.1.18 | Навигация (импортируется в Tasks, основной роутинг — кастомный) |
| `@react-navigation/native-stack` | ^7.3.28 | Stack-навигатор (зависимость) |
| `@react-navigation/stack` | ^7.4.10 | Stack-навигатор (зависимость) |
| `@react-native-async-storage/async-storage` | ^2.2.0 | Локальное хранение настроек |
| `@react-native-community/netinfo` | ^11.4.1 | Информация о сети |
| `axios` | ^1.12.2 | HTTP-клиент для API DMC/1С/печати |
| `axios-retry` | ^4.5.0 | Автоповтор запросов при сетевых сбоях |
| `react-native-vision-camera` | ^4.7.2 | Сканирование через камеру (QR, DataMatrix, EAN-13, Code-128) |
| `react-native-broadcast-receiver` | file:../components/modules/... | Локальный модуль: приём broadcast от ТСД-сканера |
| `react-native-quick-crypto` | ^1.0.6 | Криптографические хеши (createHash) |
| `react-native-nitro-modules` | ^0.32.0 | Нативные модули (зависимость quick-crypto) |
| `react-native-file-logger` | ^0.7.1 | Запись логов в файлы на устройстве |
| `react-native-fs` | ^2.20.0 | Файловая система (проверка папок логов) |
| `react-native-device-info` | ^14.1.1 | Android ID, информация об устройстве |
| `react-native-date-picker` | ^5.0.13 | Компонент выбора даты/времени |
| `react-native-sound-player` | ^0.14.5 | Звуковые сигналы при ошибках сканирования |
| `react-native-svg` | ^15.15.5 | SVG-графика в UI |
| `ping-react-native` | ^1.3.2 | ICMP ping для диагностики сети |
| `@thehale/react-native-keep-awake` | ^0.2.0 | Запрет ухода в сон (закомментирован в App.jsx) |

### 5.2. Dev dependencies

| Пакет | Версия | Назначение |
|-------|--------|------------|
| `@react-native-community/cli` | 20.0.0 | CLI React Native |
| `@react-native/babel-preset` | 0.81.4 | Babel-пресет RN |
| `@react-native/metro-config` | 0.81.4 | Конфигурация Metro bundler |
| `@react-native/eslint-config` | 0.81.4 | Правила ESLint |
| `@react-native/typescript-config` | 0.81.4 | TS-конфиг для RN |
| `@babel/core`, `@babel/preset-env`, `@babel/runtime` | ^7.25.x | Транспиляция |
| `typescript` | ^5.8.3 | TypeScript |
| `@types/react`, `@types/jest`, `@types/react-test-renderer` | ^19/^29 | Типы |
| `eslint` | ^8.19.0 | Линтер |
| `jest` | ^29.6.3 | Тестовый фреймворк |
| `prettier` | 2.8.8 | Форматирование |
| `react-test-renderer` | 19.1.0 | Рендер для тестов |

### 5.3. Локальный модуль: react-native-broadcast-receiver

Путь: `components/modules/react-native-broadcast-receiver/`  
Подключение в `package.json`: `"file:../components/modules/react-native-broadcast-receiver"`

Нативный Android-модуль (Kotlin) для прослушивания Android Broadcast Intent от сканеров ТСД. API:
- `BroadcastReceiver.setIntentActionConfig([{ action, datakey }])`
- `BroadcastReceiver.addEventListner(callback)` → `{ data }`

Поддерживает Bridgeless mode RN.

---

## 6. Android: разрешения и подключение нативных модулей

### 6.1. Два уровня разрешений

| Уровень | Где настраивается | Когда нужно |
|---------|-------------------|-------------|
| **Manifest** (объявление) | `android/app/src/main/AndroidManifest.xml` + манифесты библиотек | Всегда — без записи в манифесте система не даст доступ |
| **Runtime** (запрос у пользователя) | JS/TS-код (`useCameraPermission`, `PermissionsAndroid`) | Только для *dangerous* permissions (камера, хранилище на Android 6+) |

При сборке Gradle **сливает** (`manifest merge`) все `AndroidManifest.xml` из `android/app` и подключённых модулей (`node_modules/*/android`, `components/modules/*/android`) в один итоговый манифест APK.

### 6.2. Текущие разрешения приложения

Файл: `android/app/src/main/AndroidManifest.xml`

| Разрешение | Модуль / функция | Тип запроса |
|------------|------------------|-------------|
| `INTERNET` | API DMC, 1С, печать, ping | Только manifest |
| `CAMERA` | `react-native-vision-camera` (`QRScan.tsx`) | Manifest + **runtime** (`useCameraPermission`) |
| `RECEIVE_BOOT_COMPLETED` | Зарезервировано (boot) | Только manifest |
| `com.android.scanner.permission.RECEIVE_SCAN` | ТСД-сканеры (broadcast) | Только manifest |
| `READ_EXTERNAL_STORAGE` | Логи (`react-native-fs`, `FileLogger`) | Manifest (+ runtime на Android ≤12 при записи во внешнее хранилище) |
| `WRITE_EXTERNAL_STORAGE` | Логи в `Download/dmc/` | Manifest (+ runtime на Android ≤12) |

**Атрибуты `<application>`:**
- `android:usesCleartextTraffic="true"` — HTTP без TLS (сервер DMC по локальной сети)
- `android:requestLegacyExternalStorage="true"` — доступ к `Download/` на старых API
- `android:screenOrientation="portrait"` на `MainActivity` — только портрет

**Package:** `com.dmc_mobile`

### 6.3. Как добавить разрешение для нового Android-модуля

**Шаг 1. Проверить README модуля** — какие `uses-permission` и `uses-feature` требует библиотека.

**Шаг 2. Manifest merge (предпочтительно).** Если модуль из `node_modules` и подключается через autolinking (`settings.gradle` → `autolinkLibrariesFromCommand()`), его манифест подтянется автоматически. Для локального модуля — см. п. 6.4.

**Шаг 3. Дублировать в app-манифесте при необходимости.** Если merge не сработал или нужно явное объявление — добавить в `android/app/src/main/AndroidManifest.xml` **до** тега `<application>`:

```xml
<uses-permission android:name="android.permission.NEW_PERMISSION" />
```

**Шаг 4. Runtime-запрос (если dangerous).** В JS перед использованием API:

```javascript
import { PermissionsAndroid, Platform } from 'react-native';

if (Platform.OS === 'android') {
  await PermissionsAndroid.request(PermissionsAndroid.PERMISSIONS.CAMERA);
}
```

Для камеры в проекте уже используется хук `useCameraPermission()` из `react-native-vision-camera` в `components/scanning/QRScan.tsx`.

**Шаг 5. Пересборка.** После изменений манифеста обязателен полный rebuild:

```bash
npm run android
```

Hot reload **не** подхватывает изменения `AndroidManifest.xml`.

### 6.4. Подключение нативного модуля (на примере `react-native-broadcast-receiver`)

Локальный модуль требует **ручного** связывания в трёх местах:

**1) `android/settings.gradle`** — путь к Android-проекту модуля:

```gradle
include ':react-native-broadcast-receiver'
project(':react-native-broadcast-receiver').projectDir = new File(
  rootProject.projectDir,
  '../components/modules/react-native-broadcast-receiver/android'
)
```

**2) `android/app/build.gradle`** — зависимость:

```gradle
dependencies {
    implementation project(':react-native-broadcast-receiver')
}
```

**3) `android/app/src/main/java/com/dmc_mobile/MainApplication.kt`** — регистрация `ReactPackage` (если autolinking не подхватил):

```kotlin
import com.broadcastreceiver.BroadcastReceiverPackage

override fun getPackages(): List<ReactPackage> =
    PackageList(this).packages.apply {
        add(BroadcastReceiverPackage())
    }
```

**4) Разрешения модуля** — в `components/modules/react-native-broadcast-receiver/android/src/main/AndroidManifest.xml` объявлено `com.google.android.c2dm.permission.RECEIVE`; при сборке сливается в APK. Дополнительно в app-манифесте объявлен `RECEIVE_SCAN` для ТСД.

**5) JS-сторона** — `package.json`:

```json
"react-native-broadcast-receiver": "file:../components/modules/react-native-broadcast-receiver"
```

Использование: `BroadcastReceiverScaner.jsx` → `BroadcastReceiver.setIntentActionConfig(state_broadcast.broadcast_data)`.

### 6.5. Autolinking (модули из npm)

Большинство зависимостей (`vision-camera`, `async-storage`, `device-info` и др.) подключаются автоматически:

- `android/settings.gradle` → `autolinkLibrariesFromCommand()`
- `android/app/build.gradle` → `autolinkLibrariesWithApp()`

Для таких модулей достаточно `npm install` и пересборки. Разрешения из их манифестов попадают в APK через manifest merge; при конфликтах смотреть отчёт: `android/app/build/outputs/logs/manifest-merger-*-report.txt`.

### 6.6. Настройка ТСД-сканера (не Android permission)

Broadcast-сканер не требует отдельного runtime-разрешения в приложении, но на устройстве нужно включить **Intent output / Broadcast** в настройках сканера. Список поддерживаемых `action` + `datakey` — `state_broadcast.broadcast_data`, инструкция — `components/setting/BroadCastInstruction.jsx`.

---

## 7. Скрипты запуска

```bash
npm start          # Metro bundler
npm run android    # Сборка и запуск на Android (единственная целевая платформа)
npm run lint       # ESLint
npm test           # Jest
```

> `npm run ios` в `package.json` остаётся от шаблона RN — **не использовать**.

---

## 8. Архитектурные особенности и заметки

1. **Нет единого React Navigation Stack** — навигация через MobX `routing.pages` и условный рендер в `App.jsx`.
2. **Крупные сторы** — `state_aggregation` (~1180 строк), `state_variable` (~965), `api.request` (~1776) — основная бизнес-логика.
3. **Смешение JS/TSX** — проект преимущественно на JS, отдельные файлы на TypeScript.
4. **Типографские коды** — отдельная ветка логики для кодов, напечатанных типографией (не из БД DMC).
5. **Мультипортовая архитектура** — API (8025), агрегация (8026), печать (8033) — разные сервисы на одном хосте.
6. **Автотесты** — папка `components/service/autoTest/` и `components/test/` для dev-режима.
7. **Версионирование** — changelog ведётся в `state_version.version[]` (26+ записей).

---

## 9. Карта зависимостей (упрощённо)

```
App.jsx
 ├── async_state ──► AsyncStorage, api.config (URL)
 ├── state ──► apiRequest, UI modals
 ├── routing ──► navigate/pages
 ├── state_funcional ──► start page
 ├── apiRequest ──► axios (req, reqAggr, reqPrinter, req1C)
 ├── ConteinerApp ──► Header, modals, CheckStructureDM
 │    └── [active page component]
 ├── Menu ──► selectMenu → routing.navigate
 └── BroadcastReceiverScaner / QRScan
      └── state_scan_code ──► state_structure_dm, state_aggregation
```

---

## 10. Файлы для быстрого старта разработки

| Задача | Файлы |
|--------|-------|
| Новая страница | `routing.jsx`, `Menu.jsx`, `App.jsx`, новый компонент в `components/` |
| Новый API-метод | `api.request.jsx`, при необходимости `api.config.jsx` |
| Настройка | `async_state.jsx`, `Setting.jsx` |
| Логика сканирования | `state_scan_code.jsx`, `BroadcastReceiverScaner.jsx`, `QRScan.tsx` |
| Агрегация | `state_aggregation.jsx`, `components/agregation/*` |
| Переменные печати | `state_variable.jsx` |
| Стили/цвета | `style/var_style.js`, `style/PublicCss.js` |
| Версия/changelog | `state_version.jsx` |
| Android-разрешения | `android/app/src/main/AndroidManifest.xml`, README модуля, `manifest-merger-*-report.txt` |
| Подключение нативного модуля | `settings.gradle`, `app/build.gradle`, `MainApplication.kt`, `package.json` |

---

*Документ создан для внутренней работы с проектом. Обновлять при значительных архитектурных изменениях. Платформа: только Android.*
