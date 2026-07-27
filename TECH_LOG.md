# TECH_LOG

## [2026-07-24] Добавлен класс reqWithoutV2

### Концепция

Создать в `api.config.jsx` аналог класса `req` без `/api/v2/` в URL.

### Изменённые файлы

- `components/service/api/api.config.jsx`
- `components/service/state/async_state.jsx`

### Выполненные работы

1. В `api.config.jsx` создан `export const reqWithoutV2` — axios-инстанс с `baseURL: async_state.url_without_v2` и `timeout: 3000`.
2. Скопирована конфигурация `axiosRetry` (3 retry, те же условия и delay).
3. Скопированы request и response интерсепторы из `req` (заголовки `dmc-client-type`/`dmc-client-id`, `serverPing`, `state_debug`, `writeResponse`/`writeErrorResponse`).
4. В `async_state.jsx`:
   - Добавлен импорт `reqWithoutV2`.
   - Добавлено поле `url_without_v2 = ''`.
   - Добавлен метод `setUrlServerWithoutV2` — устанавливает `url_without_v2 = http://${server}:${port}/` и обновляет `reqWithoutV2.defaults.baseURL`.
   - Вызовы `setUrlServerWithoutV2()` добавлены в `getStoreData` и `checkSettings`.

### Проверка

- ESLint: 0 новых ошибок.
- Существующие классы (`req`, `reqAggr`, `reqPrinter`) не изменены.
