# Задачи DMC Mobile

> **Только Orchestrator** изменяет этот файл и статусы задач.
> Planner подготавливает содержание новых записей и возвращает Orchestrator.

## Статусы

| Статус | Описание |
|---|---|
| `PLANNED` | Задача сформирована Planner |
| `ARCHITECTURE` | Архитектурный план готов |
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

#### Описание
[Что нужно сделать и зачем]

#### Критерии готовности
- [ ] ...
- [ ] ...

#### Документация
- @docs PROJECT_DOCS.md — [раздел]
- @docs [путь к файлу проекта]
- @web [URL] — [что проверить]

#### Архитектурный план
_(заполняется Architect)_

#### Циклы Developer→Test→Review
0

#### История
- YYYY-MM-DD — создано Planner
```

## Активные задачи

_(задачи добавляет Orchestrator после проверки Planner)_

## Завершённые

См. `DONE.md`
