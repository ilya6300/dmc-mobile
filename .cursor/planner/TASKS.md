# Задачи DMC Mobile

> **Только Orchestrator** изменяет этот файл и статусы задач.

## Чекпоинты плана

- [x] План согласован (`validate-kigu-aggregation`)
- [x] Задачи созданы
- [x] Архитектура готова (`SPEC.md`)
- [x] UI-спека готова (не требуется)
- [x] Разработка завершена
- [x] Тесты написаны
- [x] Review пройден
- [x] Документация обновлена (`PROJECT_DOCS.md` — не требуется)
- [x] Задачи перенесены в `DONE.md`

## Активные задачи

### TASK-001: DiagnosticNet_v2 — последовательная сетевая диагностика

- **Статус:** DEVELOPMENT_COMPLETE
- **Приоритет:** High
- **Исполнитель:** React Native Developer
- **Зависимости:** —

#### Чекпоинты задачи

- [x] PLANNED
- [x] ARCHITECTURE
- [x] IN_DEVELOPMENT
- [x] DEVELOPMENT_COMPLETE
- [ ] IN_TESTING
- [ ] TESTING_COMPLETE
- [ ] IN_REVIEW
- [ ] REVIEW_APPROVED
- [ ] IN_DOCUMENTATION
- [ ] DONE

#### Описание

Создать `components/device/DiagnosticNet_v2.jsx` — новый экран диагностики сети с последовательным сценарием: HTTP-проверка портов → пауза 1 с → ICMP-пинг. Статусы ожидания, цветовая индикация, кнопка «Отчёт» с модальной сводкой. Существующие файлы не изменять; подключение в `App.jsx` выполняет пользователь.

#### Документация

- @docs `.cursor/planner/PLAN.md`
- @docs `components/device/DiagnosticNet.jsx` — эталон UI v1

#### Циклы Developer→Test→Review

0

## Завершённые

См. `DONE.md`
