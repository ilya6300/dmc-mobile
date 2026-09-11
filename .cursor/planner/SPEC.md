# SPEC.md — TASK-004: Проверка структуры КИГУ при агрегации

**Задача:** TASK-004  
**План:** `validate-kigu-aggregation`  
**Исполнитель:** React Native Developer  
**Статус:** готово к разработке

---

## 1. Обзор

Перед назначением КИГУ в `data_kigu` и передачей в `aggr_dm` / печать необходимо валидировать полный GS1-код через существующий `state_structure_dm.identifyCode`. Проверка выполняется **независимо** от настройки `async_state.check_structure_dm` (эта настройка влияет только на UI-панель `CheckStructureDM`).

### Scope

| Входит | Не входит |
|---|---|
| `codegenAggrKigu` в `api.request.jsx` | `postAggregation` |
| Jest-тесты для `codegenAggrKigu` | Шаблоны печати |
| | UI-панель `CheckStructureDM` |
| | Построение агрегата |

---

## 2. Текущее поведение (`codegenAggrKigu`)

```898:939:components/service/api/api.request.jsx
  codegenAggrKigu = async () => {
    // ...
    while (!kiguIsLife) {
      res = await reqAggr.post(`codegen/kigu?task_id=...`);
      const lifeCode = await state_aggregation.checkLifeCodeKigu(res.data.data.code);
      if (lifeCode === 'expired') continue;
      // ...
    }
    state_aggregation.setParameters('data_kigu', res.data.data.code);
    return res.data.data.code;
  };
```

Сейчас проверяется только срок жизни. Базовый код из `codegen/kigu` сохраняется без валидации структуры.

---

## 3. Целевое поведение

### Алгоритм (внутри цикла `while (!kiguIsLife)`)

1. Получить `baseCode = res.data.data.code` от `codegen/kigu`.
2. Проверить срок жизни (`checkLifeCodeKigu`) — как сейчас; при `expired` → `continue`.
3. Получить запись агрегата: `aggrRecord = await this.getAggregationID(baseCode)`.
4. Собрать полный GS1-код для проверки:
   - Если `aggrRecord.dm_93` непустой → `fullCode = baseCode + '\x1D' + dm_93` (где `dm_93` — значение как в БД, с префиксом `93` если уже есть).
   - Иначе если `dm_91` и `dm_92` непустые → нормализовать AI-префиксы (см. §3.1) → `fullCode = baseCode + '\x1D' + dm_91 + '\x1D' + dm_92`.
   - Иначе → `fullCode = baseCode` (проверять как есть).
5. Вызвать `state_structure_dm.identifyCode(fullCode, { dbKind: 'aggregate', task: state_aggregation.tasks })`.
6. Если `identifyResult.valid === false` (или `identifyResult.error`):
   - `state.visibleMessageServer(true, причина)` — текст из `identifyResult.error` или дефолт «Невалидная структура КИГУ».
   - **Не** вызывать `setParameters('data_kigu', ...)`.
   - `continue` — запросить следующий КИГУ.
7. При успешной проверке структуры и срока:
   - `state_aggregation.setParameters('data_kigu', baseCode)` — сохранять **базовую** часть (как сейчас).
   - `updateCountAggrPrinting(...)` и `return baseCode`.

### 3.1 Нормализация `dm_91` / `dm_92`

Переиспользовать логику из `postAggregation` (строки 1140–1158 `api.request.jsx`):

```javascript
const dm_91 =
  checkAggrIDinBD.dm_91?.length === 6 && checkAggrIDinBD.dm_91 !== '' && checkAggrIDinBD.dm_91 !== null
    ? checkAggrIDinBD.dm_91
    : checkAggrIDinBD.dm_91?.length !== 6 && checkAggrIDinBD.dm_91 !== '' && checkAggrIDinBD.dm_91 !== null
    ? `91${checkAggrIDinBD.dm_91}`
    : null;
// аналогично для dm_92 с префиксом `92`
```

Для `dm_93` — использовать значение из БД как есть (см. `searchTail` в `state_aggregation.jsx`).

### 3.2 Независимость от `check_structure_dm`

```javascript
// НЕ проверять async_state.check_structure_dm
// Валидация в codegenAggrKigu всегда активна
```

---

## 4. Изменения по файлам

| Файл | Действие |
|---|---|
| `components/service/api/api.request.jsx` | Добавить импорт `state_structure_dm`; расширить `codegenAggrKigu`; вынести хелпер `buildFullKiguCode(baseCode, aggrRecord)` (приватный метод класса или локальная функция в файле) |
| `components/service/api/api.request.codegenAggrKigu.test.js` | **Создать** — тесты сценариев из §5 |

---

## 5. Тесты (`api.request.codegenAggrKigu.test.js`)

Моки: `reqAggr`, `getAggregationID`, `state_structure_dm.identifyCode`, `state_aggregation.checkLifeCodeKigu`, `state.visibleMessageServer`, `state_aggregation.setParameters`.

| # | Сценарий | Ожидание |
|---|---|---|
| 1 | Валидный КИГУ с `dm_93` | `data_kigu` = baseCode, возврат baseCode |
| 2 | Валидный КИГУ с `dm_91`+`dm_92` (без префиксов в БД) | `identifyCode` вызван с собранным fullCode, сохранён baseCode |
| 3 | Невалидный КИГУ | `visibleMessageServer` с причиной, `data_kigu` не установлен, второй запрос `codegen/kigu` |
| 4 | Невалидный при `check_structure_dm = false` | Всё равно отклоняется и запрашивается следующий |

Паттерн моков — по аналогии с `DMInfo.finalizeStructureAndCrpt.test.js`.

---

## 6. Критерии приёмки

- [ ] Невалидный КИГУ не попадает в `data_kigu`, `aggr_dm` и печать
- [ ] Валидный КИГУ сохраняется как baseCode (без крипто-хвоста)
- [ ] Проверка срока жизни сохранена
- [ ] `check_structure_dm` не влияет на валидацию в `codegenAggrKigu`
- [ ] Jest-тесты проходят
- [ ] Линтер без ошибок в изменённых файлах

---

## 7. Риски

| Риск | Митигация |
|---|---|
| `getAggregationID` вернул `undefined` | Проверять `fullCode = baseCode`, `identifyCode` с `dbKind: 'missing'` или `'aggregate'` по контексту |
| Бесконечный цикл при всех невалидных | Существующий цикл `while` + `continue`; 404 обрабатывается в `catch` как сейчас |

---

## 8. Документация

- @docs `components/service/api/api.request.jsx`
- @docs `components/service/state/state_structure_dm.js`
- @docs `components/service/state/state_aggregation.jsx`
