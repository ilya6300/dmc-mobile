# Задачи DMC Mobile

> **Только Orchestrator** изменяет этот файл и статусы задач.

## Чекпоинты плана

- [x] План согласован (`PLAN.md` → Approved)
- [x] Задачи созданы
- [x] Архитектура готова (`SPEC.md`)
- [x] Разработка завершена
- [ ] Тесты написаны
- [ ] Review пройден
- [ ] Документация обновлена (`PROJECT_DOCS.md` — после завершения)
- [ ] Задачи перенесены в `DONE.md`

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

#### Критерии готовности

- [ ] Создан только `DiagnosticNet_v2.jsx`
- [ ] Последовательный цикл: порты (`Promise.all`) → пауза 1 с → ICMP
- [ ] Статусы фаз и портов с цветовой индикацией
- [ ] Кнопка «Отчёт» при `diagnosticPhase !== 'idle'`, модалка со сводкой
- [ ] Остановка диагностики, debounce 3 с, сброс при новом запуске

#### Документация

- @docs `.cursor/planner/PLAN.md`
- @docs `components/device/DiagnosticNet.jsx` — эталон UI v1
- @docs `components/service/api/api.request.jsx` — `testServer`, `codegenAggrDmcTestPort`, `testBdPrintService`
- @docs `components/UI/modal/ModalUI_v1.jsx` — модалка отчёта
- @docs `node_modules/ping-react-native` — `useICMP`, `PingStatus`

#### Циклы Developer→Test→Review

0

#### История

- 2026-08-13 — создано Orchestrator по `PLAN.md`

## Завершённые

См. `DONE.md`
