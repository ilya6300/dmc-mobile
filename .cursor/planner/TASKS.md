# Задачи DMC Mobile

> **Только Orchestrator** изменяет этот файл и статусы задач.

## Чекпоинты плана (PLAN.md — параллельная сборка в «Сбор агрегата»)

- [x] План согласован
- [x] Задачи созданы / обновлены
- [x] Архитектура готова (`SPEC.md` — TASK-009)
- [x] UI-спека готова (паттерн QueryTaskAgregation)
- [x] Разработка завершена
- [x] Тесты написаны
- [x] Review пройден
- [x] Документация обновлена (не требуется)

## Активные задачи

### TASK-013: HeaderInfoBar — свайп вверх, модалка со всеми описаниями

- **Статус:** REVIEW_APPROVED
- **Документация:** @docs `.cursor/planner/SPEC.md`, @docs `components/UI/HeaderInfoBar.jsx`, @docs `components/UI/modal/ModalUI_v1.jsx`
- **Чекпоинты:** [x] План | [x] Архитектура | [x] Разработка | [x] Тесты (нет автотестов UI; ручная проверка) | [x] Review (self)

### TASK-012: Двухшаговый выбор уровня при выборе задания в сборе агрегата

- **Статус:** IN_DEVELOPMENT
- **Документация:** @docs `components/agregation/AgregationStart.jsx`, @docs `components/agregation/QueryAggregationLevelChoice.jsx`, @docs `components/agregation/ListTaskAggregation.jsx`
- **Чекпоинты:** [x] Архитектура (устно) | [ ] Разработка | [ ] Тесты | [ ] Review

### TASK-011: Параллельная сборка набор L0 + агрегат L1

- **Статус:** DONE
- **Документация:** @docs `.cursor/planner/SPEC.md`
- **Чекпоинты:** [x] Архитектура | [x] Разработка | [x] Тесты (8/8 utils) | [x] Review (self) | [x] Неполный L1 из наборов (кнопка + NoCompectCheck)

## Завершённые

См. `DONE.md` (включая TASK-009, TASK-010, TASK-011)
