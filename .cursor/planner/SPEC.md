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

---

# SPEC.md — Массовая камера: рамки DataMatrix (TASK-019)

**Статус:** DONE — Review cycle 2 `[APPROVED]`

**План:** требования пользователя из диалога утверждены для TASK-019.

## Наблюдаемый дефект и root cause

На Android `CodeScannerPipeline` создаёт `InputImage` с `rotationDegrees`, поэтому ML Kit возвращает `code.frame` в визуально вертикальной системе координат. При этом `CodeScannerFrame` передаёт исходные размеры буфера (`inputImage.width/height`), обычно landscape. Текущий `codeToOverlayRect` ошибочно применяет независимые коэффициенты `layout.w / frame.width` и `layout.h / frame.height`:

1. перепутана ориентация ширины/высоты источника;
2. проигнорированы единый масштаб и центральный crop стандартного `Camera resizeMode="cover"`;
3. независимые масштабы превращают квадратный DataMatrix в вытянутый прямоугольник;
4. `isCodeOnScreen` использует уже неверную геометрию;
5. overlay, отсутствующий в следующем непустом callback, остаётся в registry, а при полном исчезновении всех кодов Android callback с пустым массивом не вызывается; таймер удерживает рамку до 700 мс.

## Минимальный production scope

- `components/scanning/QRScan.tsx`
- новая чистая утилита `components/scanning/codeOverlayGeometry.ts` (допустимо другое имя рядом с `QRScan`, без новой зависимости)
- `components/scanning/CodeOverlayLayer.tsx` менять только если это необходимо для передачи уже вычисленного квадратного rect; стили, цвета, label и tap-поведение не менять.
- Не менять `DMInfo.jsx`, preview queue, API, парсинг кодов, цветовые статусы и одиночный scan flow, кроме использования той же исправленной функции координат.

## Контракт преобразования координат

Для portrait layout и задней камеры:

```text
sourceWidth  = frame.width > frame.height ? frame.height : frame.width
sourceHeight = frame.width > frame.height ? frame.width  : frame.height

scale  = max(layoutWidth / sourceWidth, layoutHeight / sourceHeight)
cropX  = (sourceWidth  * scale - layoutWidth)  / 2
cropY  = (sourceHeight * scale - layoutHeight) / 2

mappedX      = code.frame.x      * scale - cropX
mappedY      = code.frame.y      * scale - cropY
mappedWidth  = code.frame.width  * scale
mappedHeight = code.frame.height * scale
```

Это формула для фактического default `resizeMode="cover"`; не использовать разные `scaleX/scaleY`. Не прибавлять `layout.x/layout.y`: rect и overlay layer находятся в локальных координатах Camera view. Невалидные/нулевые размеры по-прежнему дают `null`.

Для `type === 'data-matrix'` рамка обязана быть квадратной вокруг центра mapped bounding box:

```text
centerX = mappedX + mappedWidth / 2
centerY = mappedY + mappedHeight / 2
side    = max(mappedWidth, mappedHeight)
x       = centerX - side / 2
y       = centerY - side / 2
w = h   = side
```

Для `ean-13`, `code-128`, `qr` не навязывать квадратность (сохранить mapped bounding box). Округление выполнять только для финальных `x/y/w/h`, чтобы не накапливать ошибку crop/центровки.

Проверка видимости должна использовать пересечение rect с Camera layout, а не только центр:

```text
right > 0 && bottom > 0 && left < layoutWidth && top < layoutHeight
```

## Контракт жизненного цикла overlay

1. На каждом непустом `onCodeScanned` сопоставить текущие коды с registry как сейчас (одинаковый `value` — ближайшая позиция).
2. После сопоставления немедленно удалить registry-записи, ключи которых не попали в `seen` текущего callback. Это убирает код, исчезнувший при наличии других кодов в кадре.
3. Поскольку Android `CodeScannerPipeline` не вызывает callback для пустого результата, сохранить fallback-таймер, но сократить окно: `OVERLAY_STALE_MS = 200`, `OVERLAY_PRUNE_MS = 100`, удаление при `age >= OVERLAY_STALE_MS`.
4. После любого добавления, изменения геометрии или удаления публиковать новый массив overlay. При одном только обновлении `lastSeenAt` лишний render не нужен.
5. При выходе из массового режима или размонтировании очистить registry и опубликованные overlay; существующую очистку interval сохранить.
6. Не связывать lifetime рамки с lifetime preview/API session: `onArrayCodeLost` остаётся на своём `ARRAY_CODE_SESSION_STALE_MS`. Геометрическая рамка должна исчезать быстро, а cache/session может жить по существующему контракту.

## UI / Design

- Рамка DataMatrix квадратная, центр совпадает с центром распознанного кода.
- Существующие `-5/+10` visual padding, border width, цвет, label и нажатие сохраняются; после padding итоговая рамка также квадратная.
- Частично видимый код допускается, полностью вышедший за Camera layout не рисуется.
- Acceptance на устройстве: при portrait-камере рамки совпадают с DataMatrix по X/Y; квадрат не вытянут; исчезнувший код не оставляет рамку дольше 300 мс.

## Инструкции React Native Developer

1. Прочитать поле «Документация» TASK-019 и указанные локальные исходники VisionCamera.
2. Вынести формулу в чистую тестируемую утилиту и использовать её и для массовых overlay, и для существующей одиночной рамки.
3. Реализовать reconcile текущего кадра с немедленным удалением unseen и коротким fallback stale.
4. Сохранить matching одинаковых `value` по расстоянию, tap payload, presentation и session callbacks.
5. Не писать тесты и не менять файлы тестов; после production-изменений передать Orchestrator.

## Инструкции React Native Test Writer

Добавить отдельные Jest-тесты чистой геометрии/reconcile и при необходимости расширить `CodeOverlayLayer.test.tsx`:

1. landscape frame `1280x720`, portrait layout: source становится `720x1280`, применяется единый cover scale и правильный center crop;
2. DataMatrix с прямоугольным native box получает `w === h`, центр не меняется;
3. не-DataMatrix сохраняет пропорции bounding box;
4. rect полностью за каждой из четырёх границ невидим, частичное пересечение видимо;
5. два одинаковых `value` сопоставляются с ближайшими прежними рамками;
6. запись, отсутствующая в следующем непустом кадре, удаляется сразу;
7. при полном отсутствии callback stale-запись удаляется на границе 200 мс с fake timers;
8. padding `CodeOverlayLayer` сохраняет квадратность (`width === height` при `w === h`) и tap callback не регрессирует.

Реализованный Developer reconcile остался внутри `QRScan`, поэтому lifecycle проверять компонентным тестом, не требуя нового production-export:

- замокать `react-native-vision-camera`; `useCodeScanner` должен сохранить переданный callback, а `Camera` — отрендерить тестовый host/component с вызываемым `onLayout`;
- замокать MobX stores и scanning-зависимости минимально, чтобы включить `scan_camera` и `array_scan_camera`, затем вызвать сохранённый `onCodeScanned`;
- после первого кадра проверить props переданного в `CodeOverlayLayer` overlay; после следующего непустого кадра без прежнего кода проверить немедленное удаление unseen;
- с fake timers проверить сохранение до 199 мс и удаление на/после 200 мс при отсутствии новых callback;
- переключение массового режима и unmount должны очистить overlay/таймер без state update after unmount;
- одинаковые `value` на разных позициях должны сохранять ближайшее сопоставление; тест не должен полагаться на порядок Map, кроме явно проверяемого контракта.

Исправить существующую TS-типизацию `CodeOverlayLayer.test.tsx` разрешено, поскольку это test-only файл: типизировать renderer как `ReactTestRenderer` и не использовать его до присваивания. Production-код не менять. Если component mock технически не позволяет проверить lifecycle без production-изменения, остановиться и вернуть Orchestrator конкретный блокер; самостоятельно добавлять export/refactor в `QRScan.tsx` запрещено.

## Чек-лист React Native Reviewer

- Формула точно учитывает portrait orientation и `cover`; отсутствуют независимые X/Y scale.
- Квадратность применяется только к DataMatrix и сохраняет центр.
- Видимость проверяется пересечением с локальным Camera layout.
- Unseen удаляются в текущем callback; пустой кадр закрыт коротким stale fallback.
- `onArrayCodeLost` не ускорен вместе с визуальной рамкой.
- Нет изменений вне scope (`DMInfo`, API, preview status, цвета/labels, одиночная бизнес-логика).
- Все новые и существующие scanning-тесты проходят; interval/effect очищаются.

Review cycle 1 выполнить по production- и test-diff TASK-019:

1. Прочитать поле «Документация» TASK-019 и сверить `QRScan.tsx`, `codeOverlayGeometry.ts`, `codeOverlayGeometry.test.ts`, `QRScan.overlayLifecycle.test.tsx`, `CodeOverlayLayer.test.tsx` с этой SPEC.
2. Проверить численно хотя бы один `1280x720 → 360x800` пример: `source=720x1280`, один `scale=0.625`, горизонтальный crop `45`; исключить повторный поворот или независимое растяжение.
3. Проверить округление после square-center расчёта и отсутствие смещения центра более чем на допустимые 0.5 px.
4. Проследить lifecycle registry: ближайший match одинакового value, immediate deletion unseen, stale `>=200`, публикация state только при изменении, очистка interval и registry.
5. Отдельно проверить переход array mode: после отключения рамки очищены и больше не рендерятся; cleanup не вызывает state update после unmount.
6. Подтвердить разделение времён жизни: визуальный overlay 200 мс, `arrayScanSession` остаётся на `ARRAY_CODE_SESSION_STALE_MS`, `onArrayCodeLost` не вызывается из overlay cleanup.
7. Проверить, что тестовые моки действительно проходят через callback `useCodeScanner`, `onLayout` и fake timers, а не подтверждают заранее заданные props; отсутствие brittle-зависимости от Map order.
8. Запустить целевые scanning suites и lint изменённых production/test файлов. Общий TypeScript учитывать отдельно: ранее существовавшая ошибка `CodeOverlayLayer.test.tsx` должна быть закрыта test-only типизацией; новые TS-ошибки недопустимы.
9. Reviewer не меняет production или test code. При finding вернуть Orchestrator путь/строки, влияние и требуемое поведение; при соответствии выдать `[APPROVED]`.

## Возврат после Review cycle 1

### React Native Developer — выполнено

Scope строго `components/scanning/codeOverlayGeometry.ts`. Тесты не менять.

Для DataMatrix нельзя независимо округлять рассчитанные `x/y` и неокруглённый `side`: это допускает смещение итогового центра на 0.75 px. Сохранить неокруглённые `centerX/centerY`, затем:

```text
roundedSide = round(max(mappedWidth, mappedHeight))
roundedX = round(centerX - roundedSide / 2)
roundedY = round(centerY - roundedSide / 2)
w = h = roundedSide
```

Итоговый центр `(roundedX + roundedSide / 2, roundedY + roundedSide / 2)` должен отличаться от неокруглённого mapped-центра не более чем на 0.5 px по каждой оси. Для не-DataMatrix сохранить существующее финальное округление. Не менять mapping, visibility, registry lifecycle, stale/session constants или `QRScan.tsx`. Выполнить точечные TypeScript/lint проверки production-файла и вернуть Orchestrator; regression test пишет только Test Writer.

### React Native Test Writer — выполнить сейчас

Production-код не менять.

1. В `codeOverlayGeometry.test.ts` добавить regression input, который на старой реализации даёт 0.75 px: landscape frame `1280x720`, layout `360x800`, DataMatrix box `{ x: 100, y: 100, width: 4, height: 2 }`. Сравнить итоговый центр DataMatrix с mapped-центром такого же box без квадратности; отклонение по X и Y должно быть `<= 0.5`, `w === h`.
2. `CodeOverlayLayer.test.tsx`: после guard сохранить гарантированно определённый renderer в отдельную `const` и использовать её внутри `act`; не применять optional chaining, скрывающий ошибку теста.
3. `QRScan.overlayLifecycle.test.tsx` mock `CodeOverlayLayer`: заменить `props: unknown` на явный test props type/`Record<string, unknown>`, чтобы spread был типобезопасным.
4. `renderScanner`: после guard присвоить renderer в гарантированно определённую `const`, использовать её для `onLayout` и return.
5. Для mock `async_state` не присваивать boolean полю, которое TypeScript выводит из production как `Promise<void>` (`scan_camera`); либо убрать ненужный reset, либо работать через отдельный явно типизированный test-only mock alias `{ scan_camera: boolean; array_scan_camera: boolean; auto_camera: boolean }`.
6. Запустить целевые suites, весь заявленный набор scanning-тестов, lint и TypeScript. Успех Jest/lint без чистого TypeScript не считается завершением тестового этапа.

После успешного повторного тестирования вернуть Orchestrator для `IN_REVIEW`, cycle 2.

## React Native Reviewer — cycle 2

Reviewer не меняет production или test code.

1. Сначала закрыть findings cycle 1:
   - `codeOverlayGeometry.ts`: `roundedSide` вычисляется до позиции, а `x/y` — от неокруглённых `centerX/centerY`; итоговая ошибка центра по каждой оси `<= 0.5 px`;
   - `CodeOverlayLayer.test.tsx`: renderer после guard имеет гарантированный тип;
   - `QRScan.overlayLifecycle.test.tsx`: spread mock props типобезопасен, renderer после guard определён, mock `async_state` не получает несовместимый boolean через production Promise-тип.
2. Проверить regression test как реально падающий на старом алгоритме с ошибкой 0.75 px и проходящий на новом. Реализованный эквивалентный box `{ x: 80, y: 40, width: 20, height: 28 }` допустим, если Reviewer численно подтверждает старое смещение 0.75 px; замена на ранее предложенный box не требуется.
3. Повторно проверить полный scope TASK-019: portrait + cover, квадрат только DataMatrix, intersection visibility, nearest matching одинаковых values, immediate unseen cleanup, stale 200/prune 100, cleanup array mode/unmount, независимый `ARRAY_CODE_SESSION_STALE_MS`.
4. Подтвердить отсутствие production-изменений от Test Writer и отсутствие правок вне перечисленных scanning-файлов.
5. Запустить/подтвердить 9 suites / 65 tests, `npx tsc --noEmit`, ESLint изменённых файлов и IDE lint.
6. При полном закрытии findings выдать `[APPROVED]`; иначе вернуть Orchestrator новые или незакрытые findings с severity, путём/строками и влиянием.

## Завершение

- Reviewer cycle 2: `[APPROVED]`; findings cycle 1 закрыты, full scope соответствует SPEC.
- Проверки: 9 suites / 65 tests; `npx tsc --noEmit` passed; IDE lint clean; ESLint 0 errors / 2 existing warnings.
- Документация: отдельные `PROJECT_DOCS.md`, QA-документ и Release Notes не требуются; технический и ручной acceptance-контракт сохранён в этой SPEC, релиз версии не заявлен.

---

# SPEC.md — Массовая камера: стабильность рамок (TASK-020)

**Статус:** DONE — Review cycle 1 `[APPROVED]`

**Зависимость:** TASK-019 завершена; пользователь подтвердил на устройстве правильность координат. Геометрический контракт TASK-019 заморожен.

**План:** требования пользователя из диалога утверждены для TASK-020 без изменения текущего `PLAN.md`.

## Цель и root cause

Исправить только flicker массовых рамок:

1. `syncStableArrayOverlays` немедленно удаляет registry-запись, которой нет в очередном callback;
2. ML Kit периодически пропускает физически присутствующий код;
3. fallback stale `200 мс` слишком короткий, а Android может не отправить callback при полном отсутствии результатов;
4. каждое небольшое изменение native bounding box немедленно заменяет опубликованную геометрию и визуально дёргает рамку.

Рамка должна переживать краткие пропуски, плавно следовать за изменением уже вычисленного rect и удаляться после подтверждённого отсутствия.

## Жёсткие ограничения

Категорически не менять:

- `components/scanning/codeOverlayGeometry.ts`, формулу `cover`, portrait orientation, crop и округление;
- результаты `codeToOverlayRect`, квадратность DataMatrix и `isOverlayRectVisible`;
- `components/scanning/CodeOverlayLayer.tsx`, `-5/+10` padding, border, цвета, labels и presentation;
- tap, payload и parsing cache;
- API, `arrayScanSession.*`, `ARRAY_CODE_SESSION_STALE_MS`, `onArrayCodeLost`;
- одиночный scan flow и одиночную рамку;
- набор типов распознаваемых кодов и правила фильтрации visibility;
- новые npm-пакеты и animation API.

Сглаживание выполняется только после существующего `codeToOverlayRect`: точный measured rect TASK-019 остаётся целевым значением и отдельно хранится без коррекции.

## Scope файлов

Production:

- изменить только `components/scanning/QRScan.tsx`.

Tests:

- изменить только `components/scanning/QRScan.overlayLifecycle.test.tsx`.

`codeOverlayGeometry.ts`, `CodeOverlayLayer.tsx`, `arrayScanSession.js`, `DMInfo.jsx` и их тесты не изменять; существующие regression suites должны пройти без обновления ожиданий.

## Константы стабилизации

```text
OVERLAY_MATCH_DISTANCE_PX = 48
OVERLAY_GEOMETRY_SMOOTHING_MS = 120
OVERLAY_MISS_RETENTION_MS = 300
OVERLAY_MISS_CONFIRMATIONS = 2
OVERLAY_STALE_MS = 600
OVERLAY_PRUNE_MS = 100
```

- Порог matching остаётся строго `< 48 px`.
- `120 мс` — time-based low-pass, независимый от частоты callback.
- Unseen-запись удаляется в callback только при одновременном выполнении `missedCallbacks >= 2` и `age >= 300 мс`.
- Если callbacks полностью прекратились, interval удаляет запись при `age >= 600 мс`; с шагом `100 мс` фактическое удаление происходит в диапазоне `[600, 700)` мс от последней детекции.

## Registry overlay

`TrackedCodeOverlay` должен хранить:

```text
id, createdOrder, value, type
x, y, w, h
observedX, observedY, observedW, observedH
lastSeenAt, missedCallbacks
```

- `x/y/w/h` — публикуемая сглаженная геометрия.
- `observed*` — последний точный rect из неизменённого `codeToOverlayRect`.
- Matching выполняется по `observedX/observedY`, а не по отстающей display-геометрии.
- `createdOrder` и монотонный ref обеспечивают уникальный стабильный id и детерминированный tie-break. Счётчик допустимо сбрасывать вместе с registry при выходе из массового режима.

## Reconcile каждого callback

1. Сохранить текущий путь `visibleCodes → codeToOverlayRect`; не менять visibility.
2. До matching удалить записи с `now - lastSeenAt >= OVERLAY_STALE_MS`.
3. Сопоставлять только записи с одинаковым `value`.
4. Для каждого `value` построить пары current detection ↔ unmatched registry entry и детерминированно сортировать по расстоянию между measured `x/y` и `observedX/observedY`, затем по `createdOrder`, затем по индексу detection.
5. Greedy-сопоставить уникальные пары с расстоянием строго `< OVERLAY_MATCH_DISTANCE_PX`.
6. Для обычного match:
   - `elapsed = max(0, now - lastSeenAt)`;
   - `alpha = min(1, elapsed / OVERLAY_GEOMETRY_SMOOTHING_MS)`;
   - для `x/y/w/h`: `display + (measured - display) * alpha`;
   - записать measured rect в `observed*`;
   - обновить `lastSeenAt`, сбросить `missedCallbacks = 0`;
   - дополнительное округление не выполнять.
7. Если `type` изменился, применить measured rect целиком без interpolation, чтобы не получить промежуточное нарушение квадратности.
8. Оставшиеся detections попарно сопоставить с ближайшими оставшимися registry-записями того же `value` как relocation без ограничения 48 px. Сохранить id, сразу применить measured rect без smoothing и сбросить miss. Это исключает старую ghost-рамку плюс новую рамку при реальном скачке.
9. Только detection, для которого не осталось registry-записи того же `value`, создаёт новую запись и получает уникальный id.
10. Для каждой старой несопоставленной записи увеличить `missedCallbacks`.
11. Удалить unseen-запись только при одновременном `missedCallbacks >= 2` и `now - lastSeenAt >= 300 мс`; иначе сохранить без публикации пустого состояния.
12. Публиковать новый массив только при добавлении, удалении, изменении `type` или фактическом изменении display `x/y/w/h`. Изменение только `lastSeenAt`, `missedCallbacks` или `observed*` не вызывает render.

Для DataMatrix → DataMatrix один `alpha` применяется к обеим равным сторонам, поэтому `w === h` сохраняется. Smoothing не должен давать overshoot.

## Periodic purge и cleanup

- Каждые `100 мс` удалять overlay с `age >= 600 мс` и публиковать state только при фактическом удалении.
- Существующий purge preview/API session выполнять отдельно и без изменений.
- Overlay reconcile/purge никогда не вызывает `onArrayCodeLost`.
- Выход из array mode очищает registry и опубликованные overlay немедленно.
- Unmount очищает interval и registry без state update после unmount.

## UI / Design

- Visual design полностью заморожен; меняется только temporal stability существующих рамок.
- При неподвижном коде единичные ML Kit misses не вызывают исчезновение/повторное появление.
- При плавном движении рамка следует без резких покадровых прыжков, заметного накопительного отставания и overshoot.
- Допустимый краткий ghost ограничен stale-окном: менее `700 мс` при полном отсутствии callback.
- На подтверждённом устройстве в portrait проверить один и несколько DataMatrix: координаты, квадратность, visibility, presentation и tap остаются прежними.

## Инструкции React Native Developer

1. Прочитать поле «Документация» TASK-020 и полный контракт TASK-019.
2. Изменить только lifecycle registry в `QRScan.tsx` по алгоритму выше.
3. Не выносить новую архитектуру и не добавлять dependency/animation.
4. Сохранить путь array session, presentation, payload и nearest matching одинаковых values.
5. Не менять production-файлы геометрии и слоя отображения.
6. Проверить очистку interval/registry/state при mode off и unmount.
7. Не писать и не изменять тесты; после production-изменения вернуть Orchestrator.

## Инструкции React Native Test Writer

Production-код не менять. Расширить только `QRScan.overlayLifecycle.test.tsx`, использовать fake timers, frame `1280×720` и layout `360×800`.

1. **Краткий miss:** `t=0` — `a(x=150), b(x=400)`; `t=100` — только `b`; обе рамки остаются, пустое overlay-состояние не публикуется.
2. **Подтверждённое отсутствие:** `t=0` — `a,b`; `t=100` — только `b` (miss 1); `t=299` — только `b` (miss 2, `a` остаётся); `t=300` — только `b`, `a` удаляется один раз.
3. **Возврат после miss:** `t=0` — `a`; `t=100` — callback без `a`; `t=200` — `a` снова; остаётся одна рамка с прежним id, miss сброшен.
4. **Нет callback:** после детекции в `t=0` рамка существует в `t=599` и удаляется interval при `t=600`.
5. **Time-based smoothing:** native `x=150` в `t=0` даёт measured/published `x=49`; native `x=166` в `t=60` даёт measured `x=59`, `alpha=0.5`, published `x=54`; тот же measured `x=59` в `t=120` даёт published `x=56.5`.
6. **Квадрат при smoothing:** два DataMatrix разного размера после interpolation сохраняют `w === h`.
7. **Одинаковые values:** при двух одинаковых codes и обратном порядке следующего callback прежние ids следуют ближайшим observed-позициям.
8. **Relocation >48 px:** одно value перемещается дальше порога; остаётся одна рамка с тем же id, measured rect применяется сразу, ghost не создаётся.
9. **Второй физический код с тем же value:** из одной рамки появляются две detections; registry содержит ровно две уникальные рамки.
10. **Cleanup:** mode off очищает overlay немедленно; unmount очищает interval; нет state update after unmount.
11. **Разделение lifecycle:** overlay purge не вызывает `onArrayCodeLost`; mock session продолжает получать неизменный `ARRAY_CODE_SESSION_STALE_MS`.
12. Без изменений ожиданий запустить `codeOverlayGeometry.test.ts`, `CodeOverlayLayer.test.tsx`, `arrayScanSession.test.js` и остальные scanning suites.

Обязательные проверки: целевые Jest suites, `npx tsc --noEmit`, ESLint изменённых файлов и IDE lint.

## Чек-лист React Native Reviewer

- Diff TASK-020 ограничен `QRScan.tsx` и `QRScan.overlayLifecycle.test.tsx`.
- `codeOverlayGeometry.ts`, `CodeOverlayLayer.tsx`, `arrayScanSession.*`, `DMInfo.jsx` и их ожидания не изменены.
- Формула/округление/квадратность/visibility TASK-019 полностью сохранены.
- Matching использует measured `observed*`, сохраняет строгий порог `<48`, стабильный id и детерминированный nearest tie-break.
- Relocation >48 не создаёт ghost; настоящий второй одинаковый code создаёт вторую рамку.
- Miss-removal требует одновременно двух miss-callback и возраста `300 мс`.
- No-callback fallback удаляет при `>=600 мс`; prune остаётся `100 мс`.
- Smoothing time-based `120 мс`, без дополнительного округления/overshoot; DataMatrix остаётся квадратным.
- State публикуется только при display/add/remove/type change; timestamp/miss-only update не рендерит.
- `ARRAY_CODE_SESSION_STALE_MS`, session purge, `onArrayCodeLost`, API, tap/payload/presentation и single scan flow не изменены.
- Mode off/unmount не оставляют overlay, interval или state update after unmount.
- Все scanning suites, TypeScript, ESLint и IDE lint проходят.

## Acceptance criteria

1. Координаты и визуальный контракт TASK-019 на устройстве не изменились.
2. Единичный/краткий intermittent miss не вызывает flicker.
3. Повторная детекция до удаления продолжает существующую рамку с тем же id.
4. Небольшой jitter сглаживается по измеримому контракту `120 мс`.
5. Реальное движение отслеживается; скачок больше `48 px` не оставляет ghost.
6. При продолжающихся callbacks подтверждённо отсутствующая рамка удаляется не раньше двух miss и `300 мс`.
7. При полном прекращении callbacks рамка удаляется за `[600, 700)` мс.
8. Несколько одинаковых values сопоставляются с ближайшими measured-позициями и не меняются рамками.
9. Session/API TTL, `onArrayCodeLost`, presentation, payload и tap работают как до TASK-020.
10. Cleanup режима/unmount корректен; все regression и новые lifecycle tests проходят.

## Завершение

- Developer изменил только `components/scanning/QRScan.tsx`.
- Test Writer изменил только `components/scanning/QRScan.overlayLifecycle.test.tsx`.
- Reviewer cycle 1: `[APPROVED]`; constants, observed/display geometry, smoothing, deterministic matching/relocation, miss retention, stale fallback, publishing и cleanup соответствуют SPEC.
- Геометрия TASK-019, UI/presentation, tap/payload, session TTL, `onArrayCodeLost` и single scan flow не изменены.
- Проверки: 9 suites / 73 tests passed; `npx tsc --noEmit`, IDE lint и diff-check passed; ESLint 0 errors / 2 existing warnings.
- Документация: `PROJECT_DOCS.md`, отдельный QA-документ и Release Notes не требуются — публичные API, stores, архитектура и бизнес-процессы не менялись; технический и ручной acceptance-контракт сохранён в этой SPEC; релиз версии не заявлен.

---

# SPEC.md — расположение камеры QRScan (TASK-021)

**Статус:** DONE

**План:** `.cursor/planner/PLAN-qrscan-camera-layout.md` (Approved)

## Проблема

После «Отбраковка» → меню → «Информация по коду» превью камеры смещено. `QRScan` размонтируется и монтируется снова. `camContainer` задаёт `width: state.wDisplay` внутри родителя с padding, а `Camera` стоит на `flex: 1` во вложенном absolute-блоке. Пустое состояние «Отбраковки» добавляет ребёнка `flex: 1` и `width: state.wDisplay`, контейнер вырастает выше экрана. Android `surface-view` сохраняет этот прямоугольник на следующем экране.

## UI / Design

Сохранить текущий вид: текст подсказок по центру, кнопка съёмки, рамки кодов, диалоги отбраковки. Меняется только привязка превью к контейнеру экрана.

## Изменения

### `components/scanning/QRScan.tsx`

- `cam1`: `StyleSheet.absoluteFillObject` вместо `{ width: '100%', flex: 1 }`.
- `Camera`: `androidPreviewViewType="texture-view"`.
- `camContainer`: `width: '100%'`, `minHeight: 0`, `overflow: 'hidden'`. Убрать `width: state.wDisplay`. Остальные поля `camContainer` не менять.

### `components/defect/DefectComponent.jsx`

Только пустая ветка `InfoComponent` (нет `dmDefected`, `aggrDefected`, `query`). Отдельный стиль, общий `infoContainer` не трогать:

- `width: '100%'`
- `flexGrow: 1`, `flexShrink: 1`, `minHeight: 0`
- `padding: 10`, `gap: '5%'`, `justifyContent: 'center'`
- без `width: state.wDisplay` и без `flex: 1`

## Запрещено

- `PublicCss`, логика сканера, `codeOverlayGeometry`, диалоги `QueryThisOrParrent`, `DefectedDMCompoent`, `DefectedAggrComponent`.
- Новые файлы и компоненты.

---

# SPEC.md — Обработка брака (TASK-022)

**План:** `.cursor/planner/PLAN.md`

## Маршрутизация

| path | Компонент |
|------|-----------|
| `rejectProcess` | `RejectProcessing` |

Меню: `collectionMenu`, `event: 'rejectProcess'`, после «Отбраковка». `routing.pages`: subscription 1.

## API

`apiRequest.getAggregateRejects(code)` → `GET aggregate_rejects?code=` (`encodeURIComponent`). Ответ: массив `data` при `success`.

Размер уровня: `getTask(taskid)` → `dimensions[String(level)].size`.

## Экран

Файлы: `components/reject/RejectProcessing.jsx`, `components/reject/rejectProcessing.utils.js`.

Скан: broadcast / `QRScan` + `useDmInfoArrayCameraOverlay`, как `AggregationSearch`.

Состояние локальное: массив отказов с `items[].check`, `levelSize`, `activeTab`. Первый скан — загрузка; далее — отметка кода в активной вкладке (`codeMatchesRow`). Кнопки «Собрать»/«Забыть» — заглушки.

Вкладки при `data.length > 1`. Список: укороченный код (`01`+14 GTIN+`21`), `[live_status]`, «i» → fullscreen `Modal`.

## UI / Design

Цвета проверенной строки `#28ad0d96` как `ItemCheckDm`. Шапка полей по PLAN. `GrayInfo` до загрузки данных.

## Запрещено

- Менять `ItemCheckDm`, `state_aggregation.getInfoThisAggregate`.

---

# SPEC.md — UX-улучшения экрана «Обработка брака» (TASK-023)

**Статус:** DONE — Review cycle 1 `[APPROVED]`

**План:** UX-ревью пользователя (вне функциональных изменений `PLAN.md`)

## Scope

Только `components/reject/RejectProcessing.jsx`, `components/reject/rejectProcessing.utils.js` (и тесты utils при смене контракта вкладок). Без изменений API, routing, скана, flex-раскладки камеры и структуры строки списка.

## Не делать (явно отклонено)

1. Фиксированный блок скана / перестройка flex layout экрана.
3. Перестройка строки списка (flex/column, новая иерархия колонок).

## П.2 — Компактная шапка

- **Причина** — крупный заголовок (`getReasonLabel(activeReject.reason)`).
- **Прогресс** — «Проверено X из Y»: X = `items.filter(check).length`, Y = `levelSize` если задан, иначе `items.length`.
- **Агрегат** — одна строка с укорочением (`numberOfLines={1}`, `ellipsizeMode="tail"`); полный код в раскрытии «Подробнее».
- **Вторичные поля** под раскрытием «Подробнее» (локальный `useState`): дата создания, задание, уровень, `reason_detail`, полный код агрегата.
- **Кнопки:** «Собрать» — основная (`BtnStyle`, полная ширина или визуальный акцент); «Забыть» — `disabled={true}`, вторичный вид; «Очистить» — компактнее (меньше отступы/ширина, не доминирует).

## П.4 — Вкладки в одну строку

- Заголовок вкладки без `\n`; `numberOfLines={1}`, `ellipsizeMode="tail"`.
- При дублирующихся причинах — короткий дискриминатор (дата/время в одну строку через утилиту, например обновить `rejectTabTitle` или добавить `rejectTabTitleShort`).

## П.5 — Модалка деталей позиции

- Подпись поля: `color: my_lite_grey` (как `modalTitle`).
- Значение: `textColor` темы (`blackBack` / `whiteBack`).
- Длинные коды (`code`, `parent_id`, `live_parent_id`): `Text` с `selectable={true}`.

## П.6 — Контраст строк списка (светлая тема ТСД, `!black_theme`, без `scan_camera` не менять камеру)

- Текст кода и статуса не `color: 'white'` на светлом фоне строки.
- Использовать `textColor` или тёмные оттенки на `itemDefault`; на `itemChecked` сохранить читаемость (как `ItemCheckDm` / `#28ad0d96`).
- Структура строки (row, порядок элементов, кнопка «i») без изменений.

## UI / Design

- Сохранить `PublicCss.containerAgregation`, порядок блоков (вкладки → шапка → список → скан).
- Тёмная тема: без регрессии существующих цветов.

## Тесты

- При изменении `rejectTabTitle` / новой утилиты вкладок — обновить `rejectProcessing.utils.test.js` (Test Writer).

---

# SPEC.md — Экран «Информация по коду»: агрегаты и EAN-128 (TASK-026)

**Статус:** DONE — Review cycle 1 `[APPROVED]`

**План:** утверждённый баг-репорт / требования из диалога (без изменения существующего `.cursor/planner/PLAN.md`)

## 1. Обзор решения

Исправляются два дефекта отображения карточки агрегата (включая агрегаты 0-го уровня вложения и GS1/EAN-128 агрегаты) на экране «Информация по коду» (`@components/scanning/DMInfo.jsx`), а также фиксируется поведение смежной обработки EAN-128:

1. **Несоответствие сигнатуры и вызова `buildAggregateBarcode`**: в `DMInfo.jsx` передаётся `(dm_id, aggregatInfo)`, тогда как в `dmInfoDetailHelpers.js` функция принимает один параметр `(aggregatInfo)`. Из-за этого карточка агрегата строится по объекту скана `dm_id` вместо записи агрегата из БД.
2. **Приоритет логических операторов в `AggrResultStructura.jsx` (строка 81)**: `||` и `&&` без группирующих скобок приводят к вычислению выражения в булево `true` при `result.aggregate === null` или `''` вместо рендера блока «Не в агрегате», а также не обрабатывается `undefined`.
3. **Сквозной разбор EAN-128 при найденном агрегате**: проверена цепочка `state_scan_code.scaningCode` → `DMInfo.loadDmInfoCard` → `state_structure_dm.identifyCode` / `finalizeStructureAndCrpt`. Поиск и открытие карточки `ResultAggregate` для EAN-128 работают штатно без изменений в `state_scan_code.jsx` и `state_structure_dm.js`.

## 2. Детальный разбор дефектов и минимальные исправления

### 2.1. `buildAggregateBarcode` (`DMInfo.jsx` и `dmInfoDetailHelpers.js`)

1. В `components/scanning/DMInfo.jsx` (строка 195) передавать аргументы в порядке `(aggregatInfo, dm_id)`:
   `const barcode = buildAggregateBarcode(aggregatInfo, dm_id);`
2. В `components/scanning/dmInfoDetailHelpers.js` обновить `buildAggregateBarcode = (aggregatInfo, dm_id) => { ... }`:
   - `barcode.code = aggregatInfo?.unit_id ?? dm_id?.dm ?? '';`
   - `barcode.weight = aggregatInfo?.weight ?? 0;`
   - `barcode.aggregate = aggregatInfo?.parent_id ?? null;`
   - безопасное обращение `aggregatInfo?.status`, `aggregatInfo?.parent_item_no`, `aggregatInfo?.parent_layer_no` через `?.`
   - логику `state_aggregation.all_product?.measure_unit ?? ''` и маппинга цветов статуса (`tasksGreen` / `error` / `''`) сохранить без изменений.

### 2.2. `AggrResultStructura.jsx` (строка 81)

Сгруппировать дизъюнкцию в скобки и учесть `null` и `undefined` через `== null`:
```jsx
{(result?.aggregate == null ||
  result.aggregate === '' ||
  result.aggregate === 'Не в агрегате') && (
```

## 3. Границы задачи (Scope)

### In Scope
- `components/scanning/DMInfo.jsx`: исправление порядка аргументов в вызове `buildAggregateBarcode(aggregatInfo, dm_id)` (строка 195).
- `components/scanning/dmInfoDetailHelpers.js`: обновление сигнатуры `buildAggregateBarcode(aggregatInfo, dm_id)` и защита от `aggregatInfo == null` с fallback `dm_id?.dm ?? ''` и `parent_id ?? null`.
- `components/scanning/AggrResultStructura.jsx`: исправление приоритета операторов в условии отображения блока «Не в агрегате» (строка 81) с поддержкой `null`, `undefined`, `''`, `'Не в агрегате'`.
- Автотесты в `components/scanning/` для `buildAggregateBarcode` и условия/рендера `AggrResultStructura`.

### Out of Scope (запрещено менять)
- Дизайн и вёрстка `ResultAggregate.jsx`, `ResultComponent.jsx`, `ParentAggregateChainTable.jsx`, `CheckStructureDM.jsx`.
- Логика `buildUnitBarcodeFromDmRecord` и `fetchParentChain`.
- Логика `state_scan_code.jsx`, `state_structure_dm.js` (`identifyCode`) и `state_aggregation.jsx`.
- Другие экраны и контракты API.

## 4. Инструкции для исполнителей

### React Native Developer
1. В `components/scanning/DMInfo.jsx` (строка 195) заменить `buildAggregateBarcode(dm_id, aggregatInfo)` на `buildAggregateBarcode(aggregatInfo, dm_id)`.
2. В `components/scanning/dmInfoDetailHelpers.js` обновить `buildAggregateBarcode = (aggregatInfo, dm_id) => { ... }` с защитой от `aggregatInfo == null` и fallback `dm_id?.dm ?? ''`, `aggregatInfo?.weight ?? 0`, `aggregatInfo?.parent_id ?? null`.
3. В `components/scanning/AggrResultStructura.jsx` (строка 81) заменить условие на `{(result?.aggregate == null || result.aggregate === '' || result.aggregate === 'Не в агрегате') && (`.
4. Не вносить правок в другие файлы.

### React Native Test Writer
1. Добавить unit-тесты в `components/scanning/` (`dmInfoDetailHelpers.test.js` и `AggrResultStructura.test.js`):
   - `buildAggregateBarcode`: агрегат 0-го уровня (`parent_id: null`, включая EAN-128 `unit_id` с `\x1D`), вложенный агрегат (`parent_id`, `parent_item_no`, `parent_layer_no`), `aggregatInfo == null` при переданном `dm_id`.
   - `AggrResultStructura`: рендер блока «Не в агрегате» при `result.aggregate` = `null`, `undefined`, `''`, `'Не в агрегате'`; отсутствие блока «Не в агрегате» и вызов `fetchParentChain` при заданном `result.aggregate`.
2. Прогнать существующие тесты `components/scanning/DMInfo.finalizeStructureAndCrpt.test.js` и `components/service/state/state_structure_dm.identifyCode.test.js`.

### Чек-лист React Native Reviewer
- Diff затрагивает только `DMInfo.jsx`, `dmInfoDetailHelpers.js`, `AggrResultStructura.jsx` и тесты в `components/scanning/`.
- `buildAggregateBarcode` корректно принимает `(aggregatInfo, dm_id)` и защищён от `aggregatInfo == null`.
- В `AggrResultStructura.jsx` условие в скобках покрывает `null`, `undefined`, `''`, `'Не в агрегате'`, не ломая `ParentAggregateChainTable` при непустом `result.aggregate`.
- Все тесты проходят без ошибок.
