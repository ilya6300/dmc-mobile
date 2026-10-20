# SPEC.md — поддержка GS1 AI 3100–3105 (TASK-014)

**Статус:** IN_DEVELOPMENT

**План:** пользователь явно разрешил считать требования и решения из диалога утверждённым планом TASK-014 без изменения текущего `PLAN.md`.

**Исполнитель после снятия блокера:** React Native Developer  
**Тесты:** React Native Test Writer  
**UI Designer:** не требуется

## Цель и scope

Добавить единообразную поддержку весовых GS1 AI `3100`–`3105` в существующих потоках сканирования, структурной проверки, сериализации, создания отсутствующего DM, агрегации, обновления веса родителей, dedupe и печати.

Внутренний и backend-формат `dm.weight`, `aggregate.weight`, `verified_in_measure_units` — целые граммы.

Вне scope:

- `3106`–`3109`, `320n`, `330n` и другие семейства веса;
- новая поддержка `335n`/volume; существующий `3353` не ломать и не записывать в weight;
- новые endpoints, DTO или поля backend;
- UI, дизайн и тексты экранов;
- миграция старых данных и несвязанный рефакторинг.

## Обязательные правила

1. Поддерживать только `3100`, `3101`, `3102`, `3103`, `3104`, `3105`.
2. После AI обязательно ровно шесть цифр (`N6`). `N5`, `N7`, нецифровые значения отклонять; вход не дополнять `padStart`.
3. AI распознаётся только в начале переданного tail либо непосредственно после физического GS (`\x1D`).
4. После N6 допускается конец строки либо GS. Завершающий GS для фиксированного N6 не требуется.
5. AI-подобные цифры внутри serial, `93` или другого значения не считаются весовым AI и не обрезают значение.
6. Точное преобразование:
   - `3100`: `rawN6 * 1000`;
   - `3101`: `rawN6 * 100`;
   - `3102`: `rawN6 * 10`;
   - `3103`: `rawN6`;
   - `3104`: `rawN6 / 10`, только если `rawN6 % 10 === 0`;
   - `3105`: `rawN6 / 100`, только если `rawN6 % 100 === 0`.
7. Округление и дробные граммы запрещены. Непредставимый integer grams код отклоняется до изменения store/API.
8. Несколько весовых AI в одном коде считаются неоднозначным вводом и отклоняются.
9. `{weight_3103}` сохраняет имя и контракт: нормализованный integer grams в виде AI `3103`/N6.
10. `dm_tail` сохраняет полный исходный tail и порядок сегментов; разрешено только существующее удаление одного начального GS при формировании payload.
11. Dedupe аппаратных событий использует полный код `dm + tail`; одинаковый base DM с разными tail — разные сканы.
12. API endpoints, DTO, статусы, task counters и UI не менять.

## Единый pure-function контракт

Создать `components/service/utils/gs1Weight.js` с канонической pure-функцией `parseGs1Weight(source)`.

Функция:

- не читает MobX stores;
- не вызывает API;
- не изменяет аргумент;
- принимает полный код или выделенный tail;
- детерминированно возвращает:

```js
{
  found: boolean,
  valid: boolean,
  ai: string | null,
  decimalPlaces: number | null,
  rawN6: string | null,
  grams: number | null,
  error:
    | null
    | 'INVALID_LENGTH'
    | 'NON_INTEGER_GRAMS'
    | 'MULTIPLE_WEIGHT_AI'
}
```

Семантика:

- AI нет: `found: false`, `valid: true`;
- один корректный AI: `found: true`, `valid: true`, `grams` — безопасный integer;
- N5/N7: `INVALID_LENGTH`;
- неточное `3104/3105`: `NON_INTEGER_GRAMS`;
- несколько AI: `MULTIPLE_WEIGHT_AI`.

Все production-пути используют эту функцию. Локальные regex для преобразования `310n` не оставлять.

## Изменения production-кода

### `components/service/state/state.jsx`

- В `reg_x_tail` заменить `3103` на `310[0-5]`.
- Удалить флаг `/g`: выражение уже поглощает хвост через `.*`, глобальный поиск не нужен.
- Повторные `.test()` не должны зависеть от `lastIndex`.

### `components/service/state/state_scan_code.jsx`

- Сохранить контракт `{ dm, tail, all_dm, fnc1 }`.
- `all_dm` — полный скан после существующего удаления AIM-префикса.
- `tail` — исходный хвост от первого корректного GS-сегмента, с внутренними GS и исходным порядком.
- `dm` — base без выделенного хвоста.
- Не выделять `310n`, встретившийся как произвольная подстрока без GS-границы.
- Сохранить прежнее разделение `91/92/93/8005` и контроль печати.

### `components/service/state/state_structure_dm.js`

- Вес `3100`–`3105` получать через `parseGs1Weight`.
- Фиксированный N6 не разбирать как variable-length AI и не искать внутри N6 «следующий AI».
- Не использовать очищенную от GS строку для доказательства границ `310n`.
- В `parsed.ai_map[ai]` хранить raw N6.
- Сохранить совместимое `parsed.weight` как raw N6 для корректного весового AI; добавить нормализованное `parsed.weightGrams`.
- `3353` хранить отдельно как volume/raw volume и не заполнять weight/weightGrams.
- Для кода с корректным `310n` предпочитать специфичное весовое правило базовому правилу той же структуры, не переставляя глобально товарные группы.
- Тест молока обязан проверять `group_name`/выбранный валидатор, а не только `valid`.
- Коды без поддерживаемого weight AI не должны изменить классификацию.

### `components/tasks/Serialization.jsx`

- POST/PATCH `weight` формировать через `parseGs1Weight` как integer grams.
- Полный tail передавать в `dm_tail`, удалив только один начальный GS.
- Не обрезать `dm_tail` по `310...`.
- Невалидный найденный AI отклонять существующим scan-error потоком до `postDM`/`patchDM`.
- Поддерживаемый корректный вес не превращать в `0`.
- При отсутствии AI сохранить существующий невесовой сценарий; не затирать доказанный backend weight без необходимости.

### `components/service/state/state_aggregation.jsx`

- `checkWeight`, add/remove/recalculate и fallback использовать `parseGs1Weight`.
- Приоритет веса элемента: корректный tail → конечный неотрицательный integer `el.weight` backend → вес неизвестен.
- Суммировать только доказанные integer weights; не допускать `NaN`.
- После добавления и удаления пересчитывать локальную сумму из актуальной коллекции.
- Невалидный поддерживаемый AI не считать нулём.
- `updateWeightAggr`: сначала корректный integer backend weight, затем parser fallback по доступному полному коду/tail.
- При неизвестном delta или нечисловом весе родителя PATCH не выполнять.
- Не подменять нечисловой вес родителя нулём.
- Сохранить рекурсивное обновление родителей и защиту `visited`.

### `components/scanning/scanDedup.js`

- Ключ dedupe: `dm + tail`.
- Одинаковый полный код в окне игнорировать; одинаковый `dm` с разным tail пропускать.
- `DEDUPE_WINDOW_MS` не менять.
- Не менять серверную бизнес-проверку уникальности DM в составе агрегата.

### `components/service/state/state_variable.jsx`

- Сохранить контракты `{weight}`, `{weight_g}`, `{weight_04}`, `{weight_05}`, brutto и EAN-переменных.
- `{weight_3103}`: integer grams `0..999999` → N6, без дроби, scientific notation или усечения.
- Вес свыше `999999` завершает подготовку переменных контролируемой ошибкой, а не выдаёт N7.
- `padStart` допустим только для нормализованных integer grams, не для входного raw AI.

### `components/sets/SetNew.jsx`

- В доказанном пути создания отсутствующего типографского DM передавать корректный integer `weight`.
- `dm_tail` сохранять полностью.
- Невалидный найденный AI не отправлять как `weight: 0`.

### `components/write_off/writeOffResolveUnknownCode.js`

- `buildWriteOffDmPostPayload` использует единый parser.
- Для корректного AI передаёт integer `weight`.
- Сохраняет полный `dm_tail`; не отрезает `310n` и последующие сегменты.
- Невалидный найденный AI не превращается в ноль.

### Не изменять без доказанного тестом влияния

- `components/service/api/api.request.jsx`: существующие методы уже передают payload.
- `components/service/state/state_variable_new.js`: production не импортирует.
- `components/agregation/Agregation.jsx`, `AgregationSpeed.jsx`, `AggregationPatch.jsx`: только если тест докажет потерю tail/weight на конкретном вызове.
- UI-компоненты, стили и нативный scanner bridge.

## API-инварианты

Сохранить существующие endpoints и сигнатуры:

- `POST dm`;
- `PATCH dm/dm?dm_id=...`;
- `GET dm/dm?dm_id=...`;
- `GET/PATCH aggregate/unit_id?unit_id=...`;
- существующие `postDM`, `patchDM`, `dmInfo`, `getAggregationID`, `upDateAggregationID`.

Поля:

- `weight` — integer grams;
- `volume` — без изменений TASK-014;
- `dm_tail` — полный исходный tail без одного начального GS;
- остальные поля, статусы и счётчики — без изменений.

## Тесты

Создать:

- `components/service/utils/gs1Weight.test.js`;
- `components/service/state/state_scan_code.weight.test.js`;
- `components/tasks/Serialization.weight.test.js`;
- `components/service/state/state_aggregation.weight.test.js`.

Расширить:

- `components/service/state/state_structure_dm.identifyCode.test.js`;
- `components/scanning/BroadcastReceiverScaner.dedup.test.js`;
- `components/service/state/state_variable.test.js`;
- `components/write_off/writeOffResolveUnknownCode.test.js`.

Если `SetNew` сохранит отдельную payload-логику, добавить `SetNew.weight.test.js`.

Обязательная матрица:

- `3100 000123 → 123000` г;
- `3101 000123 → 12300` г;
- `3102 000123 → 1230` г;
- `3103 000123 → 123` г;
- `3104 001230 → 123` г;
- `3104 001231` → reject;
- `3105 012300 → 123` г;
- `3105 012301` → reject;
- N5, N7, нецифровые значения → reject;
- AI до/после `91/92/93`, последним без GS и с завершающим GS;
- AI-подобные цифры внутри других значений не распознаются и не обрезают N6;
- два weight AI → reject;
- повторные regex-проверки не зависят от `lastIndex`;
- молоко с `3103` классифицируется как «Молоко»; фармацевтика без веса не регрессирует;
- существующий `3353` распознаётся без записи в weight;
- POST/PATCH DM передают integer grams и полный `dm_tail`;
- invalid weight не вызывает API;
- aggregation add/remove/update parent работает в граммах, без `NaN` и опасного fallback к нулю;
- dedupe различает одинаковый `dm` с разными tail;
- `{weight}=0.8`, `{weight_g}=800`, `{weight_3103}="000800"` при 800 г;
- `{weight_04}`, `{weight_05}`, brutto, EAN, reprint и attachments не регрессируют;
- EAN13, SSCC, KITU и DM без weight сохраняют поведение.

## Критерии приёмки

1. Все корректные `3100`–`3105` N6 распознаются в любой корректно GS-разделённой позиции.
2. Преобразование в grams точное; дробные граммы, N5/N7 и неоднозначные коды отклоняются до API/store.
3. `3103` сохраняет прежний бизнес-результат.
4. Полный `dm_tail` сохраняется; DTO и endpoints не меняются.
5. Aggregation add/remove/update parent использует один parser и integer grams.
6. Stateful `/g.test()` устранён минимальным diff.
7. Dedupe учитывает полный код.
8. Печатные переменные сохраняют контракты; `{weight_3103}` всегда N6 либо контролируемая ошибка диапазона.
9. Тест молока подтверждает нужную группу/валидатор.
10. `3353` и невесовые GS1-коды не регрессируют.
11. Релевантные Jest-тесты и lint проходят без новых ошибок.
12. Пользовательские несвязанные изменения и build/node_modules artifacts не затронуты.

## Риски

- `state.jsx` уже имеет пользовательские незакоммиченные изменения: только минимальный локальный diff.
- Общий split затрагивает все сканы: обязательны регрессии `91/92/93/8005`, AIM и контроль печати.
- Нельзя глобально переставлять товарные группы ради weighted milk.
- Нельзя удалять legacy `parsed.weight` и `{weight_3103}`.
- Нельзя PATCH-ить родителя от недоказанного нуля.
- Нельзя менять API-счётчики, статусы, завершение сериализации и UI.

## Документация

- @docs `.cursor/planner/PLAN.md`
- @docs `.cursor/planner/TASKS.md`
- @docs `.cursor/planner/SOURCES.md`
- @docs `components/service/state/state.jsx`
- @docs `components/service/state/state_scan_code.jsx`
- @docs `components/service/state/state_structure_dm.js`
- @docs `components/tasks/Serialization.jsx`
- @docs `components/service/state/state_aggregation.jsx`
- @docs `components/scanning/scanDedup.js`
- @docs `components/service/state/state_variable.jsx`
- @docs `components/sets/SetNew.jsx`
- @docs `components/write_off/writeOffResolveUnknownCode.js`
- @docs `components/service/api/api.request.jsx`
- @web `https://ref.gs1.org/ai/3100`
- @web `https://ref.gs1.org/ai/3101`
- @web `https://ref.gs1.org/ai/3102`
- @web `https://ref.gs1.org/ai/3103`
- @web `https://ref.gs1.org/ai/3104`
- @web `https://ref.gs1.org/ai/3105`
