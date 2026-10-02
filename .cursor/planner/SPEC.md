# SPEC.md — списание кодов, отсутствующих в БД

**План:** `.cursor/planner/PLAN.md`  
**Задача:** TASK-007  
**Исполнитель:** React Native Developer  
**Статус:** реализовано (TASK-007 → `DONE.md`)

---

## TASK-007: Списание — GTIN на сервере без записи КМ в БД

### Обзор

Экран «Списание» (`WriteOff.jsx`) после неудачного `dmInfo` и `getAggregationID` не должен сразу вызывать `writeErrorCode(5)`. Нужна ветка: извлечь GTIN → `GET products/{gtin}` → добавить `_code.dm` в список или показать сообщение.

**Ограничение (заказчик):** при успешном `getGtin` не проверять `check_structure_dm`.

### Файлы

| Файл | Изменение |
|---|---|
| `components/write_off/writeOffResolveUnknownCode.js` | Новый: `extractWriteOffGtin`, `resolveUnknownWriteOffCode` |
| `components/write_off/WriteOff.jsx` | Вызов resolver вместо ошибки 5 |
| `components/write_off/writeOffResolveUnknownCode.test.js` | Jest |

Без изменений: `state_write_off.jsx`, `api.request.jsx`.

### Извлечение GTIN

1. `scanDm = _code.all_dm || _code.dm`
2. `identifyCode(scanDm, { dbKind: 'missing', task: null, fnc1: _code.fnc1 }).parsed?.gtin`
3. Fallback: `checkDmCode(_code).gtin`

### `resolveUnknownWriteOffCode(_code, deps)`

`deps`: `{ getGtin, checkDmCode, identifyCode, visibleMessageServer }` — async, возвращает `string | null` (dm для списка или `null`).

| Условие | Действие |
|---|---|
| GTIN не извлечён | `visibleMessageServer(false, MSG_ONLY_PIECE)` → `null` |
| `await getGtin(gtin)` truthy | `return _code.dm` |
| Продукции нет, `checkDmCode(_code).isDM === true` | `visibleMessageServer(false, MSG_NO_PRODUCT(gtin))` → `null` |
| Иначе | `visibleMessageServer(false, MSG_ONLY_PIECE)` → `null` |

### Тексты сообщений (`state.visibleMessageServer`, первый аргумент `false`)

- **MSG_NO_PRODUCT:** `Продукция с GTIN {gtin} не найдена. Чтобы списать код, заведите продукцию на сервере`
- **MSG_ONLY_PIECE:** `Для кодов, отсутствующих в базе данных, разрешено списывать только штучные коды маркировки`

В MSG_NO_PRODUCT подставлять GTIN как в API (14 цифр из parsed/checkDmCode).

### Регрессия

Пути «код в БД» (штучный/агрегат), дубликат (18), отбраковка (50), UT через `getTask` — без изменений.

### Тесты

Моки deps; сценарии: getGtin ok; getGtin fail + isDM; getGtin fail + !isDM; нет GTIN.

---

## TASK-008: Списание — регистрация КМ через POST dm

**План:** `.cursor/planner/PLAN.md` (п.3, раздел «Дополнение POST dm»)  
**Статус:** реализовано (TASK-008 → `DONE.md`)  
**Исполнитель:** React Native Developer

### Обзор

В `resolveUnknownWriteOffCode` при успешном `getGtin(gtin)` **нельзя** сразу возвращать `_code.dm`. Сначала `POST dm`, затем — добавление в список списания только при успешном ответе.

### Файлы

| Файл | Изменение |
|---|---|
| `components/write_off/writeOffResolveUnknownCode.js` | `buildWriteOffDmPostPayload`, `postDM` в deps, ветка после `getGtin` |
| `components/write_off/WriteOff.jsx` | передать `postDM: apiRequest.postDM` в deps |
| `components/write_off/writeOffResolveUnknownCode.test.js` | сценарии POST |

### `buildWriteOffDmPostPayload(_code, gtin)`

Повторить разбор хвоста из `SetNew.jsx` (строки ~134–167):

- `numberTail91` / `numberTail92` / `numberTail93` из `_code.tail` (regex с GS `\x1d`)
- Поля объекта для `postDM`:

| Поле | Значение |
|---|---|
| `status` | `80` |
| `gtin` | извлечённый GTIN |
| `insert_by` | `'tsd'` |
| `crpt_state` | `80` |
| `dm_tail`, `dm_91`, `dm_92`, `dm_93` | как в SetNew |
| `taskid` | `null` |
| `verification_device` | `'T'` |
| `volume`, `weight` | `0` |
| `crpt_template_idx` | `0` |
| `dm` | `_code.dm` |
| `aggregate` | `null` |

`emission_date` добавляет сам `apiRequest.postDM`.

**Условие:** вызывать POST только если `checkDmCode(_code).isDM === true` (штучный DM). Если продукция найдена, но `!isDM` — не POST, сообщение `MSG_WRITE_OFF_ONLY_PIECE`.

### `resolveUnknownWriteOffCode` — обновлённый поток после `getGtin`

| Условие | Действие |
|---|---|
| `getGtin` truthy, `isDM` | `created = await postDM(payload)`; если `created` → `return _code.dm`; иначе `visibleMessageServer(false, MSG_POST_DM_FAILED)` → `null` |
| `getGtin` truthy, `!isDM` | `MSG_WRITE_OFF_ONLY_PIECE` → `null` |
| остальное | без изменений относительно TASK-007 |

### Сообщение об ошибке POST

- **MSG_POST_DM_FAILED:** `Не удалось добавить код маркировки в базу данных. Повторите сканирование или обратитесь к администратору`

(Точный текст можно уточнить при review; не использовать `writeErrorCode(5)`.)

### Зависимости resolver

```js
{
  getGtin,
  postDM,
  checkDmCode,
  identifyCode,
  visibleMessageServer,
}
```

### Тесты

1. `getGtin` ok, `isDM` ok, `postDM` resolves data → возврат `_code.dm`, `postDM` вызван с ожидаемым `gtin`/`dm`.
2. `getGtin` ok, `postDM` returns undefined → `null`, `visibleMessageServer` с MSG_POST_DM_FAILED.
3. `getGtin` ok, `!isDM` → POST не вызывается.
4. Обновить существующий тест «продукция на сервере» — мок `postDM`.

### Риски

- Дублирование POST при повторном скане того же кода: после первого POST `dmInfo` может найти код — пойдёт основная ветка `WriteOff`; при гонке возможен 409 от API — обработать как ошибку POST.
- Согласование `status`/`crpt_state` с UT withdrawal — при расхождении с бэкендом скорректировать только константы в `buildWriteOffDmPostPayload`.
