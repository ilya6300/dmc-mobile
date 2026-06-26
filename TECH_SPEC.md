# Техническая спецификация: Валидация DataMatrix кодов (CheckStructureDM)

## 📋 Цель

Реализовать полноценный валидатор DataMatrix кодов маркировки с определением товарной группы на русском языке и проверкой структуры AI (Application Identifiers).

---

## 🏗️ Задача 8: Расширение справочника товарных групп

### Файл: `components/service/state/state_structure_dm.js`

#### 8.1. Структура данных товарной группы

```ts
interface ProductGroup {
  id: number; // ID товарной группы
  short_name: string; // Русское название (например, "Лёгкая промышленность")
  implemented: boolean; // Внедрена ли группа
  unit_templates: number[]; // Коды шаблонов КМ
  validators: ValidatorRule[]; // Правила валидации
  exp_date_required: boolean; // Требуется срок годности
  short_man_date: boolean; // Требуется дата производства
  vsd_required: boolean; // Требуется ВСД
  can_order_group_codes: boolean;
  can_dropout: boolean;
  volume_required: boolean;
  weight_required: boolean;
  group_templates: number[]; // Коды шаблонов КИГУ
}
```

#### 8.2. Структура правила валидации

```ts
interface ValidatorRule {
  '01'?: number; // Длина GTIN
  '21'?: number; // Длина серийного номера
  '91'?: number; // Длина данных о дате (опционально)
  '92'?: number; // Длина данных (опционально)
  '93'?: number; // Длина срока годности (опционально)
  '3103'?: number; // Длина веса/объёма (опционально)
  len: number; // Общая длина кода
  gtin?: number; // Для табака/никотина
  ser_nr?: number; // Для табака/никотина
  mrp?: number; // Для табака/никотина
  val_code?: number; // Для табака/никотина
}
```

#### 8.3. Список товарных групп (48 групп)

Добавить все группы из `CONCEPT.md`:

- lp (1), shoes (2), tobacco (3), perfumery (4), tires (5), pharma (7), milk (8), bicycle (9), wheelchairs (10), otp (12), water (13), beer (15), ncp (16), bio (17), antiseptic (19), petfood (20), seafood (21), nabeer (22), softdrinks (23), conserve (32), vegetableoil (33), chemistry (35), grocery (37), pharmaraw (38), construction (39), fire (40), heater (41), cableraw (42), autofluids (43), polymer (44), sweets (45), carparts (48), vetpharma (26), toys (27), radio (28), opticsfiber (34), fertilizer (53), homeware (54), frozen (52), meat (25), alcohol (11), furs (14), electronics (6), NaN (-1)

---

## 🏗️ Задача 9: Метод парсинга структуры DM

### Файл: `components/service/state/state_structure_dm.js`

#### 9.1. Метод `parseDmStructure(dm)`

**Вход:** строка DataMatrix кода (возможно с FNC1)  
**Выход:** объект с распарсенными AI:

```ts
interface ParsedDM {
  fnc1: boolean; // Присутствует ли FNC1
  gtin: string; // GTIN (AI 01)
  serial: string; // Серийный номер (AI 21)
  exp_date: string; // Срок годности (AI 93)
  man_date: string; // Дата производства (AI 11)
  weight: string; // Вес/объём (AI 3103, 3353)
  raw: string; // Исходная строка
  ai_map: Map<string, string>; // Полная карта AI -> значение
}
```

#### 9.2. Алгоритм парсинга

1. Проверить первый символ на FNC1 (код 29 или 232)
2. Итеративно искать AI-признаки (01, 21, 11, 91, 92, 93, 3103, 3353)
3. Извлекать значения фиксированной или переменной длины
4. Разделитель GS (символ 29) обозначает конец AI с переменной длиной

---

## 🏗️ Задача 10: Метод валидации DM

### Файл: `components/service/state/state_structure_dm.js`

#### 10.1. Метод `validateDm(dm)`

**Вход:** строка DataMatrix кода  
**Выход:** объект результата:

```ts
interface ValidationResult {
  valid: boolean; // Валиден ли код
  group_name: string; // Название товарной группы (рус.)
  group_id: number; // ID товарной группы
  fnc1_present: boolean; // Присутствует ли FNC1
  error?: string; // Сообщение об ошибке
  parsed?: ParsedDM; // Распарсенная структура
}
```

#### 10.2. Алгоритм валидации

1. **Проверка FNC1:** первый символ = 29 или 232, либо `state_scan_code.fnc1 === true`
2. **Определение группы:** перебор всех `validators`, поиск соответствия по структуре AI
3. **Проверка длины:** `dm.length === validator.len`
4. **Проверка AI:** соответствие позиций и длин всех признаков
5. **Возврат результата:** `{ valid, group_name, group_id, fnc1_present }`

---

## 🏗️ Задача 11: Обновление компонента CheckStructureDM

### Файл: `components/scanning/CheckStructureDM.jsx`

#### 11.1. Интерфейс отображения

```jsx
<ModalUI_v1 flag={visible} setFlag={closeModal} height={100}>
  <View>
    {/* Статус валидации */}
    <MyText color={valid ? tasksGreen : error}>
      {valid ? 'Код проверен!' : 'Код невалиден'}
    </MyText>

    {/* Товарная группа */}
    <MyText>Товарная группа: {group_name}</MyText>

    {/* FNC1 статус */}
    <MyText>{fnc1_present ? 'FNC1 присутствует' : 'FNC1 отсутствует'}</MyText>

    {/* Распарсенная структура */}
    <MyText>GTIN: {parsed?.gtin}</MyText>
    <MyText>Серийный номер: {parsed?.serial}</MyText>
  </View>
</ModalUI_v1>
```

#### 11.2. Логика компонента

- `useEffect` запускается при изменении `state.structureDm.dm`
- Вызывает `state_structure_dm.validateDm(dm)`
- Отображает результат в модальном окне

---

## 🏗️ Задача 12: Обработка краевых случаев

### Сценарии

1. **Код без FNC1:** предупреждение, но попытка валидации
2. **Несколько GS:** корректный парсинг всех разделителей
3. **Некорректная длина:** ошибка валидации с указанием ожидаемой длины
4. **Неизвестная группа:** `"Неизвестная товарная группа"`
5. **Пустая строка/null:** возврат `{ valid: false, error: "Пустой код" }`

---

## 📦 Зависимости

### Существующие

| Модуль                 | Использование               |
| ---------------------- | --------------------------- |
| `state_scan_code`      | Флаг FNC1 из сканера        |
| `state.structureDm.dm` | Текущий отсканированный код |
| `ModalUI_v1`           | Модальное окно отображения  |
| `MyText`               | Компонент текста            |

### Без новых npm-пакетов

---

## ✅ Критерии приёмки

1. Все 48 товарных групп из CONCEPT.md добавлены в справочник
2. Метод `validateDm` корректно определяет группу по AI-признакам
3. Проверка FNC1 работает для символов 29 и 232
4. Компонент отображает русское название группы
5. Обработаны краевые случаи (пустой код, без FNC1, неизвестная группа)
6. Нет утечек памяти и временных логов с `$`

---

## 🏗️ Задача 13: Независимость CheckStructureDM от наличия кода в БД

### Файл: `components/scanning/DMInfo.jsx`

#### 13.1. Проблема

Валидация структуры DataMatrix (`CheckStructureDM`) вызывается только если код найден в БД. Если код не найден (`JSON.stringify(dm) === '{}'`), вызывается `state.setParametersStructureDM('', false)`, что очищает структуру и блокирует отображение `CheckStructureDM`.

#### 13.2. Текущая логика (строки 59–114)

```jsx
const requestDm = async dm_id => {
  try {
    setDMFlag(false);
    if (!state.scan_allowed) return;
    state.setParameters('scan_allowed', false);
    let dm = null;
    dm = await apiRequest.dmInfo(dm_id.dm);
    // ... объявление barcode ...

    if (state.server_status !== 200) {
      return state.setParameters('scan_allowed', true);
    }

    setModalInfo(false);
    if (JSON.stringify(dm) !== '{}' && dm !== undefined) {
      // ← ИНИЦИАЛИЗАЦИЯ СТРУКТУРЫ ТОЛЬКО ЗДЕСЬ (строка 63-64)
      if (async_state.check_structure_dm) {
        state.setParametersStructureDM(dm_id.all_dm, true);
      }
      // ... обработка найденного кода ...
    } else {
      // ← ОЧИСТКА СТРУКТУРЫ (строка 114)
      state.setParametersStructureDM('', false);
      // ... проверка агрегации / ошибка ...
    }
  } catch (e) { ... }
};
```

#### 13.3. Новая логика

Переместить инициализацию структуры **до** запроса к БД, убрать очистку из ветки «не найден»:

```jsx
const requestDm = async dm_id => {
  try {
    setDMFlag(false);
    if (!state.scan_allowed) return;
    state.setParameters('scan_allowed', false);

    // ← НОВОЕ: Инициализация структуры ДО запроса к БД
    if (async_state.check_structure_dm && dm_id?.all_dm) {
      state.setParametersStructureDM(dm_id.all_dm, true);
    }

    let dm = null;
    dm = await apiRequest.dmInfo(dm_id.dm);
    // ... объявление barcode ...

    if (state.server_status !== 200) {
      return state.setParameters('scan_allowed', true);
    }

    setModalInfo(false);
    if (JSON.stringify(dm) !== '{}' && dm !== undefined) {
      // ← УДАЛИТЬ setParametersStructureDM отсюда
      // ... обработка найденного кода (без изменений) ...
    } else {
      // ← УДАЛИТЬ setParametersStructureDM('', false) отсюда
      // ... проверка агрегации / ошибка (без изменений) ...
    }
  } catch (e) { ... }
};
```

#### 13.4. Точечные изменения

| Строка (текущая) | Действие                                                                                                                                 |
| ---------------- | ---------------------------------------------------------------------------------------------------------------------------------------- |
| 59 (`try {`)     | Добавить после строки 61: `if (async_state.check_structure_dm && dm_id?.all_dm) { state.setParametersStructureDM(dm_id.all_dm, true); }` |
| 63-64            | **Удалить** блок `if (async_state.check_structure_dm) { ... }`                                                                           |
| 114              | **Удалить** `state.setParametersStructureDM('', false);`                                                                                 |

#### 13.5. Зависимости

| Модуль                           | Использование                                                              |
| -------------------------------- | -------------------------------------------------------------------------- |
| `state.setParametersStructureDM` | Установка `state.structureDm.dm` и `state.structureDm.flag`                |
| `async_state.check_structure_dm` | Флаг включения валидации структуры                                         |
| `dm_id.all_dm`                   | Полный отсканированный DataMatrix код                                      |
| `ConteinerApp.jsx` (строка 409)  | Условие рендера: `state.structureDm.flag && state.structureDm.dm !== null` |

#### 13.6. Безопасность изменений

- Изменяется **только** порядок вызова `setParametersStructureDM`.
- Логика обработки найденного/ненайденного кода в БД **не меняется**.
- `CheckStructureDM` продолжает работать через `state.structureDm.dm` и `state_structure_dm.validateDm()`.
- Нет изменений в API, нет новых зависимостей.

---

## ✅ Критерии приёмки (задача 13)

1. `setParametersStructureDM(dm_id.all_dm, true)` вызывается **до** `apiRequest.dmInfo()`
2. При отсутствии кода в БД `CheckStructureDM` всё равно рендерится и показывает результат валидации структуры
3. Ветка «код не найден» больше не вызывает `setParametersStructureDM('', false)`
4. При наличии кода в БД поведение не изменилось (валидация также показывается)
5. Нет регрессии в логике агрегации и обработки ошибок
