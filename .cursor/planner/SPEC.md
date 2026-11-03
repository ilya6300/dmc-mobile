# SPEC.md — Поиск агрегата (TASK-017)

**Статус:** DONE (TASK-017)

**План:** `.cursor/planner/PLAN.md` (Approved)

## Цель

Новый маршрут `agregationSearch`: скан DM/агрегата → цепочка `parent_id` → список с подтверждением → переход в `agregationCheckSpeed` с кодом.

## Маршрутизация

| path | Компонент |
|------|-----------|
| `agregationSearch` | `AggregationSearch` |

Меню: `collectionMenuAggregation`, `event: 'agregationSearch'`. `selectMenu` не задаёт `type_aggretion` для поиска.

## Логика скана

1. `dmInfo(dm)` → unit: `resolveChainStartIdFromUnit` (`aggregate` пуст → «Код не в агрегате»).
2. Иначе `getAggregationID(dm)` → `resolveChainStartIdFromAggregate` (`unit_id` → старт цепочки).
3. `fetchParentChain(startId, getAggregationID, visited, status_dm_info)`.

Локально хранить: `taskid`, `code` (скан), `aggregate` / `parent_id` с первого ответа.

## Подтверждение и переход

- Повторный скан: `codeMatchesRow(scanned, row.code)`; нет в списке → «Отсканирован не верный код».
- Клик: не подтверждён → «Сперва отсканируйте код для подтверждения».
- Подтверждён: `setPendingSearchOpenCode(unit_id)`, `setTypeAggregation('speed')`, `routing.navigate('agregationCheckSpeed')`.

## pendingSearchOpenCode

- `state_aggregation.pendingSearchOpenCode` (string).
- `setPendingSearchOpenCode(code)`, `consumePendingSearchOpenCode()` (read + clear), `clearPendingSearchOpenCode()`.
- `App.selectMenu`: в начале `clearPendingSearchOpenCode()`.
- `AgregationStart` `useEffect` on mount: consume → `openAgregation({ dm: code, tail: true })`.

## Файлы

| Файл | Действие |
|------|----------|
| `components/agregation/AggregationSearch.jsx` | Создать |
| `components/agregation/aggregationSearch.utils.js` | Создать |
| `components/menu/Menu.jsx` | Пункт меню |
| `components/service/routing/routing.jsx` | Страница |
| `App.jsx` | Рендер, clear pending |
| `components/service/state/state_aggregation.jsx` | pending |
| `components/agregation/AgregationStart.jsx` | consume pending |
| `components/scanning/parentChainUtils.js` | `taskid` в row |

## UI / Design

- Пустое состояние: `GrayInfo` «Для поиска агрегата отсканируйте код вложения»; сканер как `CheckAttach`.
- Список: `ScrollView`, строки `TouchableOpacity` + `MyText`; колонки Задание, № агрегата, Код, Статус.
- Подтверждённая строка: цвет `tasksGreen`.
- «Очистить»: `BtnStyle`, `width: state.wDisplay * 0.8`.
- Тёмная тема: `async_state.black_theme`, `PublicCss`.

## Тесты

- `aggregationSearch.utils.test.js`
- `parentChainUtils.test.js` — ожидание `taskid` в row

---

# SPEC.md — Проверка вложений, SSCC 20 цифр (TASK-018)

**Статус:** DONE

**План:** `.cursor/planner/PLAN-check-attach-sscc.md` (Approved)

## Проблема

В `CheckAttach.jsx` для SSCC успех проверялся только через `00` + код и код без `00`, без точного равенства. При `parent_id ===` отсканированному SSCC из 20 цифр цепочка поднималась выше корня и давала «Код НЕ найден».

## Решение

| Файл | Изменение |
|------|-----------|
| `components/agregation/checkAttach.utils.js` | `sameAggregateCode(scannedAggregate, candidate)` |
| `components/agregation/CheckAttach.jsx` | успех и ветка «тот же уровень, другой код» через util |
| `components/agregation/checkAttach.utils.test.js` | unit-тесты |

## Контракт `sameAggregateCode`

1. Пустой `candidate` или корень → `false`.
2. `root === parent` → `true`.
3. Корень не SSCC (не `reg_x_sscc18/20`) → только п.2.
4. Корень SSCC → additionally `00`+root, root+`00`+parent, сравнение `replace(/^00/, '')` обеих сторон.

## Риски регрессии

- «Поиск агрегата» не затронут (`codeMatchesRow` отдельно).
- Обход `joinRenderAggr` без изменений.

## Тесты

- `checkAttach.utils.test.js` — 6 кейсов.
