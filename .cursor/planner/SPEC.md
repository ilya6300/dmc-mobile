# SPEC.md — getTask (версии сервера) и пустой host принтера

**План:** `PLAN.md` (пункты 1–2)  
**Задачи:** TASK-005, TASK-006  
**Исполнитель:** React Native Developer  
**Статус:** готово к разработке

---

## TASK-005: Адаптация `getTask` под версию DMC Server

### Обзор

`getAllTasks` уже выбирает endpoint по `state.version_server` (ветка `1047` → `tasks/list`, иначе `tasks/unified_query`). Метод `getTask` всегда вызывает только `tasks/unified_query?tasks=…`, из‑за чего на серверах с версией, содержащей `1047`, задание по id не загружается.

### Файлы

| Файл | Изменение |
|---|---|
| `components/service/api/api.request.jsx` | Метод `getTask` |

### Целевое поведение

1. Повторить условие из `getAllTasks` (строки ~207–215):

   - Если `String(state.version_server).includes('1047')` →  
     `GET tasks/list?tasks=${task}&view=full`
   - Иначе →  
     `GET tasks/unified_query?tasks=${task}`

2. При `res.status === 200` возвращать `res.data.data.response[0]` (как сейчас).

3. Обработка ошибок и `console.error` — без изменений по смыслу.

### Риски

- Убедиться, что `tasks/list?tasks=&view=full` для одного id возвращает тот же shape элемента, что и `unified_query` (используется в `TaskStart`, `state_task`, `state_aggregation.getInfoThisAggregate`).

### Тесты

- Jest: мок `req`, два сценария (`version_server` с `1047` и без) — проверка URL запроса и возврата `response[0]`.

---

## TASK-006: Пустой `host` принтера при печати

### Обзор

При `setting_printer.host === ""` станция печати отвечает 422 с WinError 10049. Пользователю нужно сообщение **«Нет связи с принтером»** до запроса или вместо сырого ответа сервера.

### Файлы

| Файл | Изменение |
|---|---|
| `components/service/api/api.request.jsx` | Метод `tsdPrinting` |

### Целевое поведение

1. Перед `reqPrinter.post('printing', print)` (после проверки шаблона и `printing_in_progress`):

   - `const host = print?.setting_printer?.host`
   - Если `host == null` или `String(host).trim() === ''`:
     - `state.visibleMessageServer(false, 'Нет связи с принтером', 'error')`
     - `return` (блок `finally` по-прежнему сбрасывает `printing_in_progress`).

2. Не менять глобальный interceptor `api.config.jsx` для всех 422, если клиентская проверка покрывает кейс пустого host.

3. Scope: только явная валидация host в `tsdPrinting`; не рефакторить остальную обработку 422.

### UI / Design

Не затрагивается (существующий toast/модал через `visibleMessageServer`).

### Тесты

- Jest: `tsdPrinting` с `setting_printer.host: ''` — `reqPrinter.post` не вызывается, показывается сообщение «Нет связи с принтером».

---

## Документация

- `PROJECT_DOCS.md` — не требуется (локальные исправления API-слоя).
