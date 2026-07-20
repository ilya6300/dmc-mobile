# ТЕХНИЧЕСКОЕ ЗАДАНИЕ: Изменение набора (PatchSet)

## Контекст

Необходимо реализовать компонент "Изменение набора" (PatchSet), который позволит добавлять и изымать коды из уже существующего набора. Сценарий работы:

1. Пользователь сканирует код агрегата (набора)
2. Открывается компонент PatchSet
3. При сканировании КМ:
    - Если КМ отсутствует в списке state_sets.setCollection.set — пометить код на изъятие (красный цвет в ItemCheckDm)
    - Если КМ присутствует в списке state_sets.setCollection.set — добавить код в набор (зелёный цвет в ItemCheckDm)
4. Кнопка "Пересобрать" активна, если для каждой продукции в `state_sets.setCollection.set` выполняется: `data.length === amount` (набор уже собран)

## Изменяемые файлы

### 1. `@components/service/routing/routing.jsx`

**Добавить в массив `pages`:**

```js
{
  path: 'setsPatch',
  name: 'Изменение набора',
  active: false,
  subscription: 1,
},
```

### 2. `@components/menu/Menu.jsx`

**Добавить в `collectionMenuSets`:**

```js
{
  id: 11,
  name: 'Изменение набора',
  event: 'setsPatch',
},
```

### 3. `@components/sets/PatchSet.jsx` (НОВЫЙ ФАЙЛ)

**Импорты (по аналогии с SetNew.jsx, без типографских компонентов):**

- `View`, `Button`, `React`, `useState`, `useLayoutEffect`, `MyText`, `PublicCss`, `state_sets`, `async_state`, `BroadcastReceiverScaner`, `QRScan`, `apiRequest`, `state_debug`, `state`, `error`, `tasksGreen`, `observer`, `audio_state`, `state_aggregation`, `ModalPrinting`, `SetsInfo`, `ModeAggregatePrinter`, `BtnStyle`, `BackHandlerComponent`, `ModalUI_noAbs_v1`, `state_status`

**Ключевые проверки из SetNew.jsx (обязательны для PatchSet.jsx):**

1. **Проверка статуса КМ:**

   - `if (resDM.status !== 60 && resDM.status !== 80)` → ошибка "Неподходящий статус. Статус КМ X. Коды должны быть нанесены или введены в оборот"

2. **Проверка, не находится ли КМ уже в наборе:**

   - `if (resDM.aggregate !== null && resDM.aggregate !== '')` → ошибка "Уже находится в наборе"

3. **Проверка GTIN:**

   - `if (!checkGTIN)` → ошибка "Gtin не соответствует набору. Вы пытаетесь добавить gtin X"

4. **Проверка лимита продукции (amount):**

   - `if (checkGTIN.data.length === checkGTIN.amount)` → ошибка "GTIN X уже укомплектован в текущем наборе"

5. **Проверка дубликата КМ:**
   - `if (_dm)` → ошибка "КМ X уже добавлена в текущем наборе"

**Логика сканирования для PatchSet (обновленная на основе SetNew.jsx, без типографских вложений):**

```js
const checkDmSet = async dm_id => {
  try {
    state.setParameters('scan_allowed', false);
    const result = {
      _dm: null,
      gtin: null,
      error: null,
      isError: false,
    };

    const resultError = async message => {
      try {
        state.setScanAllowed(true);
        result.error = message;
        state_debug.addRowDebugAction(
          `Ошибка изменения набора! ${state_sets.setCollection.task}`,
          message,
          error,
        );
        setMessage(message);
        setClsMsg(error);
        result.isError = true;
      } catch (e) {
        console.error('resultError', e);
      } finally {
        state.setParameters('scan_allowed', true);
        audio_state.soundError();
      }
    };

    let resDM = await apiRequest.dmInfo(dm_id.dm);
    const checkResDM = async () => {
      const checkGTIN = state_sets.setCollection.set.find(
        g => g.gtin === resDM.gtin,
      );
      if (resDM.status !== 60 && resDM.status !== 80) {
        resultError(
          `Неподходящий статус. Статус КМ ${resDM.status}. Коды должны быть нанесены или введены в оборот`,
        );
        return result;
      }
      if (resDM.aggregate !== null && resDM.aggregate !== '') {
        resultError('Уже находится в наборе');
        return result;
      }
      if (!checkGTIN) {
        resultError(
          `Gtin не соответствует набору. Вы пытаетесь добавить gtin ${resDM.gtin}`,
        );
        return result;
      } else {
        if (checkGTIN.data.length === checkGTIN.amount) {
          resultError(`GTIN ${resDM.gtin} уже укомплектован в текущем наборе`);
          return result;
        }

        const _dm = checkGTIN.data.find(d => d?.dm === dm_id.dm);
        if (_dm) {
          resultError(`КМ ${dm_id.dm} уже добавлена в текущем наборе`);
          return result;
        }
        result._dm = dm_id.dm;
        result.gtin = resDM.gtin;
        return result;
      }
    };
    if (resDM && JSON.stringify(resDM) !== '{}') {
      const resultCode = await checkResDM();
      return resultCode;
    }
    resultError(
      `Код не найден в базе данных или отсканирован не штучный код маркировки`,
    );
    return result;
  } catch (e) {
    console.error(e);
  }
};
```

**Кнопка "Пересобрать":**
- Позиция: Напротив кнопки "Выход"
- Задание: сместить ниже
- Активна, если для каждой продукции в `state_sets.setCollection.set` выполняется: `data.length === amount` (набор уже собран)

### 4. `@App.jsx`

**Добавить обработку маршрута `setsPatch`:**

```js
{
  routing.pages.find(p => p.path === 'setsPatch' && p.active) && !menu ? (
    <SetsStart setLocation={setLocation} />
  ) : null;
}
```

**Обработка в `selectMenu`:**

```js
if (e.event === 'setsPatch') {
  state_sets.setParameters('type_sets', 'patch');
}
```

## Зависимости между задачами

- Задача 1 → Задача 2 → Задача 3 → Задача 4
- Задача 5 → Задача 7 (логика сканирования влияет на активность кнопки)
- Задача 6 → Задача 7 (обработка ошибок влияет на логику "Пересобрать")

## Структура данных

**state_sets.setCollection.set:**

```js
[
  {
    gtin: 'string',
    amount: number,
    name: 'string',
    data: [{ dm: 'string' }],
    collected: boolean,
  },
];
```

**Дополнительно в PatchSet:**

- `isReassembleActive: boolean` — флаг активности кнопки

**Обновление ItemCheckDm (из CONCEPT.md п.7):**
- При добавлении нового кода: `agrdm.new = true`, `agrdm.check = true` → зелёный цвет
- При изъятии существующего кода: `agrdm.check = false`, `agrdm.new = false` → красный цвет
- Актуальный счётчик: `state_sets.setCollection.set[i].data.length` (для проверки, достаточно ли кодов для пересборки)

## API-методы (используются из SetNew.jsx)

- `apiRequest.dmInfo(dm_id)` — получение информации о коде
- `apiRequest.getAggregationID(dm_id)` — получение информации о наборе/агрегате
- `apiRequest.getTask(taskid)` — получение информации о задании
- `apiRequest.updateCountTask(taskid, obj)` — обновление счетчиков задания
- `apiRequest.updateTask(taskid, obj)` — обновление статуса задания

## Риски

1. **Лимиты**: Превышение лимита продукции может привести к ошибкам на бэкенде (проверяется `checkGTIN.data.length === checkGTIN.amount`)
2. **Цветовая индикация в ItemCheckDm**: При добавлении кода в `state_sets.setCollection.set[i].data` необходимо также добавлять его в `state_aggregation.aggregationCollection.group` через `state_aggregation.addDMGroup()`. При изъятии кода нужно удалять из `state_aggregation.aggregationCollection.group` (для сохранения цветовой информации)


## Поведение кнопки "Пересобрать"

**Логика активности (из CONCEPT.md п.8):**
- Для каждой продукции в `state_sets.setCollection.set` должно выполняться условие: `data.length === amount` (все продукты укомплектованы)
- Если хотя бы у одной продукции кодов меньше, чем нужно — кнопка неактивна

**При нажатии (из CONCEPT.md п.3):**

1. Помечаем все коды из `state_sets.setCollection.set` как на изъятие (через `state_aggregation.aggregationCollection.group`)
2. Очищаем `state_sets.setCollection.set`
3. Возвращаем пользователя к сканированию

**Пример логики цветовой индикации (из CONCEPT.md п.7):**
- Продукция 1: 6 штук всего, пометили на изъятие 2 → счётчик -2 = 4, кнопка "Пересобрать" неактивна
- Добавляем +2 = 6 → кнопка "Пересобрать" активна (все продукты укомплектованы)

## Обработка ошибок (по аналогии с SetNew.jsx)

- Всю логику сканирования обернуть в `try/catch`
- При ошибках выводить сообщения через `state.visibleMessageServer()`
- Логировать ошибки через `state_debug.addRowDebugAction()`
- Использовать `audio_state.soundError()` при ошибках
- Установка `state.setParameters('scan_allowed', true)` в `finally`
