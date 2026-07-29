# Задачи DMC Mobile

> **Только Orchestrator** изменяет этот файл и статусы задач.
> Planner подготавливает содержание новых записей и возвращает Orchestrator.

## Чекпоинты плана

- [ ] План согласован (`PLAN.md` → Approved)
- [ ] Задачи созданы
- [ ] Архитектура готова (`SPEC.md`)
- [ ] Разработка завершена
- [ ] Тесты написаны
- [ ] Review пройден
- [ ] Документация обновлена (`PROJECT_DOCS.md` — после завершения)
- [ ] Задачи перенесены в `DONE.md`

## Статусы

| Статус | Описание |
|---|---|
| `PLANNED` | Задача сформирована Planner |
| `ARCHITECTURE` | Техническая спецификация готова (`SPEC.md`) |
| `IN_DEVELOPMENT` | Разработчик в работе |
| `DEVELOPMENT_COMPLETE` | Код готов, ждёт тестов |
| `IN_TESTING` | Test Writer в работе |
| `TESTING_COMPLETE` | Тесты готовы, ждёт Review |
| `IN_REVIEW` | Reviewer в работе |
| `REVIEW_APPROVED` | Review пройден |
| `IN_DOCUMENTATION` | Документация в работе |
| `DONE` | Задача завершена |
| `BLOCKED` | Остановлена (зацикливание, блокер) |

## Шаблон задачи

```markdown
### TASK-XXX: [Короткое название]

- **Статус:** PLANNED
- **Приоритет:** Medium
- **Исполнитель:** React Native Developer | Android Developer
- **Зависимости:** TASK-YYY (если есть)

#### Чекпоинты задачи

- [ ] PLANNED
- [ ] ARCHITECTURE
- [ ] IN_DEVELOPMENT
- [ ] DEVELOPMENT_COMPLETE
- [ ] IN_TESTING
- [ ] TESTING_COMPLETE
- [ ] IN_REVIEW
- [ ] REVIEW_APPROVED
- [ ] IN_DOCUMENTATION
- [ ] DONE

#### Описание
[Что нужно сделать и зачем]

#### Критерии готовности
- [ ] ...
- [ ] ...

#### Документация
- @docs [путь к файлу проекта]
- @web [URL] — [что проверить]

#### Циклы Developer→Test→Review
0

#### История
- YYYY-MM-DD — создано Planner
```

## Активные задачи

_(задачи добавляет Orchestrator после согласования `PLAN.md` Planner)_

## Завершённые

См. `DONE.md`
