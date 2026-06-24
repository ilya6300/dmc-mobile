# Техническая спецификация: Комплексная задача "Закрытые настройки"

## 📋 Цель

Реализовать систему приватных настроек с PIN-кодом:

1. Добавить переменные состояние в стор `state.jsx`
2. Создать компонент `SwiftSettingComponentState`
3. Интегрировать модальное окно ввода PIN-кода в `Setting.jsx`

---

## 🏗️ Задача 1: Расширение MobX-стора

### Файл: `components/service/state/state.jsx`

#### 1.1. Новые observable-поля

Добавить в верхнюю часть класса (после текущих переменных):

| Поле               | Тип       | Значение по умолчанию | Назначение                                     |
| ------------------ | --------- | --------------------- | ---------------------------------------------- |
| `typography_sets`  | `boolean` | `false`               | Флаг активации режима типографских наборов     |
| `private_settings` | `boolean` | `false`               | Флаг разблокировки приватного раздела настроек |

#### 1.2. Методы управления

Добавить методы `action` для изменения состояний:

| Метод                | Параметры        | Описание                                |
| -------------------- | ---------------- | --------------------------------------- |
| `setTypographySets`  | `value: boolean` | Устанавливает флаг типографских наборов |
| `setPrivateSettings` | `value: boolean` | Устанавливает флаг приватных настроек   |

#### 1.3. Механизм реактивности

- Поля автоматически станут `observable` благодаря `makeAutoObservable(this)`
- Изменение только через методы класса для контроля состояния
- Компоненты, читающие эти поля, должны быть обернуты в `observer`

---

## 🏗️ Задача 2: Компонент `SwiftSettingComponentState`

### Файл: `components/setting/SwiftSettingComponentState.jsx`

#### 2.1. Тип компонента

**Presentational Component** с локальным `useState`. Не читает MobX-сторы напрямую.

#### 2.2. Интерфейс пропсов

| Проп         | Тип                        | Обязательный | Описание                        |
| ------------ | -------------------------- | ------------ | ------------------------------- |
| `async_name` | `string`                   | Да           | Ключ переменной в `state.jsx`   |
| `name`       | `string`                   | Да           | Отображаемое название настройки |
| `onChange`   | `(value: boolean) => void` | Да           | Колбэк при изменении значения   |

#### 2.3. Структура

- Контейнер с `View` и `MyText` (название)
- Компонент переключения (аналог `SwiftSettingComponent`)
- Локальный стейт для управления видимостью модального окна

#### 2.4. Зависимости

- `MyText` — из `components/UI/MyText`
- `StyleSheet` — из `react-native`
- `state` — из `components/service/state/state`

---

## 🏗️ Задача 3: Модальное окно PIN-кода в `Setting.jsx`

### Файл: `components/setting/Setting.jsx`

#### 3.1. Место вставки

Добавить `<SwiftSettingComponentState />`. после `<SubMenuSetting body="Закрытые настройки" />`.

#### 3.2. Компонент модального окна (внутри Setting.jsx)

**Место:** Внутри компонента `Setting`, перед возвращением JSX.

##### 3.2.1. Локальный стейт

| Стейт             | Тип       | Описание                           |
| ----------------- | --------- | ---------------------------------- |
| `pinModalVisible` | `boolean` | Видимость модального окна PIN-кода |
| `pinInput`        | `string`  | Введённый PIN-код                  |

##### 3.2.2. Функции обработки

| Функция           | Описание                                                                                |
| ----------------- | --------------------------------------------------------------------------------------- |
| `openPinModal`    | Открывает модальное окно, сбрасывает ввод                                               |
| `handlePinSubmit` | Проверяет PIN (0789), вызывает `state.visibleMessageServer` и `state.setTypographySets` |
| `handlePinCancel` | Закрывает модальное окно                                                                |

##### 3.2.3. Структура модального окна

Использовать существующие стили из `Setting.jsx`:

- `styles.myModal` — контейнер модального окна
- `styles.inptContainer` — контейнер инпута
- `styles.inpCls` — стили поля ввода (только цифры)
- `styles.btnContainer` — контейнер кнопок
- `BtnStyle` — компонент кнопок "Ок" и "Отмена"

#### 3.3. Логика проверки PIN

```
Если PIN === '0789':
  - state.setTypographySets(true)
  - state.visibleMessageServer(true, "Закрытые настройки активированы")
Иначе:
  - state.visibleMessageServer(false, "Не верный pin")
```

#### 3.4. Интеграция

- Добавить импорт `SwiftSettingComponentState`
- Добавить рендеринг нового компонента в список настроек
- Модальное окно рендерится внутри основного JSX

---

## 🔄 Управление состоянием (MobX)

### Связь компонентов и стора

```
SwiftSettingComponentState
  ↓ (прямой доступ)
state.jsx (typography_sets, private_settings)
  ↓
Setting.jsx (модальное окно PIN)
```

### Правила

- Чтение из стора: `state.typography_sets`, `state.private_settings`
- Запись: только через `state.setTypographySets(value)`, `state.setPrivateSettings(value)`
- Все UI-компоненты, читающие сторы, обернуты в `observer`

---

## 📦 Зависимости и пакеты

### Существующие (без новых npm-пакетов)

| Пакет                                       | Использование                                      |
| ------------------------------------------- | -------------------------------------------------- |
| `react-native`                              | `View`, `TextInput`, `Modal`, `Text`, `StyleSheet` |
| `mobx-react-lite`                           | `observer`                                         |
| `@react-native-async-storage/async-storage` | Не требуется (локальный стейт)                     |

### Существующие компоненты проекта

| Компонент               | Путь                                       | Использование          |
| ----------------------- | ------------------------------------------ | ---------------------- |
| `MyText`                | `components/UI/MyText`                     | Отображение текста     |
| `BtnStyle`              | `components/UI/buttons/BtnStyle`           | Кнопки модального окна |
| `SwiftSettingComponent` | `components/setting/SwiftSettingComponent` | Референс стилизации    |
| `state`                 | `components/service/state/state`           | Хранение состояния     |

---

## ✅ Критерии приёмки

### Задача 1 (state.jsx)

1. Переменные `typography_sets` и `private_settings` добавлены в `state.jsx`
2. Значения по умолчанию: `false`
3. Методы `setTypographySets` и `setPrivateSettings` работают корректно

### Задача 2 (SwiftSettingComponentState)

1. Компонент создан в `components/setting/SwiftSettingComponentState.jsx`
2. Принимает пропсы: `async_name`, `name`, `onChange`
3. Корректно рендерится в `Setting.jsx`

### Задача 3 (Модальное окно в Setting.jsx)

1. При клике на "Закрытые настройки" появляется модальное окно
2. Поле ввода принимает только цифры (`keyboardType="number-pad"`)
3. При вводе `0789` и нажатии "Ок":
   - Активируется `typography_sets`
   - Показывается сообщение "Закрытые настройки активированы"
4. При неверном PIN:
   - `typography_sets` не меняется
   - Показывается сообщение "Не верный pin"
5. Кнопка "Отмена" закрывает модальное окно без изменений

### Общие критерии

1. Отсутствуют ошибки линтера (`eslint .`)
2. Нет утечек памяти (очистка в `useEffect` при необходимости)
3. Код соответствует стиль проекта (стрелочные функции, `observer`, `?.`)
4. Нет временных логов с префиксом `$`

---

# 📦 Приложение: Спецификация задачи по enrichment counts (counts_task)

## 📋 Цель

Реализовать обогащение структуры `counts_task` в методе `createStructureCounts` стора `taskStatus` (`@components/service/state/state_task.jsx`) данными о счётчиках из API-ответа.

---

## 🏗️ Задача 4: Изменение MobX-стора `taskStatus`

### Файл: `components/service/state/state_task.jsx`

#### 4.1. Текущее состояние

```jsx
class taskStatus {
  counts_task = null; // observable
  task_status = '';

  createStructureCounts = async taskid => {
    const res = await apiRequest.getTask(taskid);
    // TODO: enrichment
  };
}
```

#### 4.2. Формат DTO API-ответа (результат `apiRequest.getTask`)

Метод `getTask` возвращает первый элемент массива `response` из `res.data.data.response`:

```ts
interface TaskResponse {
  taskid: number;
  count: {
    printed: number;
    verified: number;
    verified_in_measure_units: number;
    applied: number;
    introduced: number;
    reserved: number;
    defects: number;
    exported: number;
    amount: number;
    scanner_verified: number;
    scanner_defects: number;
    min_emission_date: string;
  };
  aggregates: { [key: string]: { /* аналогичная структура count */ } };
  dimensions: { [key: string]: { id: number; size: number; name: string; ... } };
  // остальные поля не требуются
}
```

#### 4.3. Целевая структура `counts_task`

Массив объектов вида:

```ts
interface CountEntry {
  task: number;        // res.taskid
  type: {
    name: string;      // "КМ" для основного счётчика, имя уровня из dimensions для агрегатов
    count: number;     // значение конкретного счётчика (например, verified, defects и т.д.)
  }[];
}
```

#### 4.4. Алгоритм формирования `counts_task`

**Шаг 1 — Основной счётчик (КМ):**
- Создать массив `types` для `res.count`
- Для каждого ключа в `res.count` создать объект `{ name: "КМ", count: res.count[key] }`
- *Примечание:* поскольку ключей много (12 полей), можно сгруппировать или создать один объект с полями. Уточнение: по ТЗ — массив объектов, где каждый объект представляет одну метрику.

**Шаг 2 — Агрегаты:**
- Для каждого индекса `key` в `res.aggregates`:
  - Найти соответствующий объект в `res.dimensions` по ключу `key`
  - Извлечь `dimensions[key].name` — это имя уровня (например, "Упаковка (6шт)")
  - Для каждого поля счётчика в `res.aggregates[key]` создать объект `{ name: dimensionsName, count: value }`

**Шаг 3 — Запись в стор:**
- Обернуть мутацию в `runInAction` (или использовать метод action)
- Присвоить `this.counts_task` сформированный массив

#### 4.5. Правила MobX

- `counts_task` — observable благодаря `makeAutoObservable(this)`
- Изменение `this.counts_task` внутри `createStructureCounts` допустимо, так как это асинхронный экшен
- Если требуется точечное обновление — использовать `runInAction`

---

## 📦 Зависимости

### Существующие

| Пакет/Модуль         | Использование                                    |
| -------------------- | ----------------------------------------------- |
| `mobx`               | `makeAutoObservable`                             |
| `apiRequest`         | `apiRequest.getTask(taskid)`                    |

### Нет необходимости в новых пакетах

---

## ✅ Критерии приёмки

1. `counts_task` содержит массив объектов с ключами `task` и `type`
2. Для `res.count` создаётся тип с `name: "КМ"` и соответствующим `count`
3. Для каждого агрегата в `res.aggregates` создаётся тип с `name` из `res.dimensions[index].name`
4. Мутация observable-поля происходит корректно (без ошибок MobX)
5. Обработка ошибок: если `res` не содержит `count` или `aggregates`, код не падает (fallback — пустой массив)
