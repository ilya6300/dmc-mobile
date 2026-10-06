# SPEC.md — сортировка GTIN при добавлении в набор (TASK-010)

**План:** `.cursor/planner/PLAN.md`  
**Задача:** TASK-010  
**Статус:** IN_DEVELOPMENT

---

## Цель

После успешного добавления DM в состав набора соответствующий элемент `setCollection.set` (по `gtin`) должен оказаться **первым** в массиве. Списки в `SetInfoListBlockV1.jsx` и `SetInfoListBlockV2.jsx` рендерят `state_sets.setCollection.set.map(...)` — порядок в сторе определяет порядок в UI.

---

## Scope

| Файл | Изменение |
|------|-----------|
| `components/service/state/state_sets.jsx` | После обновления `data` перемещать затронутый GTIN в индекс 0 |
| `SetInfoListBlockV1.jsx`, `SetInfoListBlockV2.jsx` | **Без изменений**, если порядок задаётся стором |

---

## Методы стора

### `addCountSet(data)`

- Уже обновляет `s.data` для `s.gtin === data.gtin`.
- Перед `runInAction`: из `updatedSet` вынуть элемент с `gtin === data.gtin` и вставить в начало (остальные — в прежнем порядке).

### `addCheakGroup(dmID)`

- При успешном матче GTIN по `dmID.dm` — тот же порядок: затронутый GTIN в начало.

### Вспомогательная функция (в том же файле, не экспорт)

```text
moveGtinToFront(setArray, gtin) → новый массив
```

- Если `gtin` не найден — вернуть копию без изменения порядка.
- Один проход: filter/find + concat, без мутации исходного массива.

---

## Не в scope

- `assemblyStructure` (начальный порядок с API).
- `removeDM`, `clearSet`.
- Рефакторинг дублирования map в `SetInfoListBlockV1`.

---

## Риски регрессии

- `checkSetCollected`, `PatchSet` / `SetNew` ищут GTIN через `.find` — порядок не влияет.
- `printingSet` / счётчики — не зависят от порядка `set`.

---

## Проверка вручную

1. Набор с ≥2 GTIN: отсканировать код второй позиции — она уходит наверх в V1 и V2.
2. Повторное сканирование того же GTIN — позиция остаётся первой.
3. Режимы `new` / `patch` / `check` — список продукции обновляется без ошибок.
