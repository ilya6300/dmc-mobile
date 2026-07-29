# Реестр документации DMC Mobile

> Справочник проектных и внешних источников. Planner и Architect дополняют этот файл при появлении новых источников (через Orchestrator).

## Проектная документация

| Документ | Путь | Когда заполнять |
|---|---|---|
| Обзор проекта | `PROJECT_DOCS.md` | После `REVIEW_APPROVED` (Technical Documentation Writer) |
| Ручное тестирование | `docs/qa/<TASK-ID>.md` | После `REVIEW_APPROVED` (QA Documentation Writer) |
| Изменения для пользователей | `docs/release-notes/<TASK-ID>.md` | После `REVIEW_APPROVED` (Release Notes Writer) |
| Сводный changelog | `docs/CHANGELOG.md` | После `REVIEW_APPROVED` (Release Notes Writer) |
| Технические изменения | `docs/technical/<TASK-ID>.md` | После `REVIEW_APPROVED` (Technical Documentation Writer) |
| Версии приложения | `components/service/state/state_version.jsx` | Задачи с версионированием |
| API конфигурация | `components/service/api/api.config.jsx` | Задачи с HTTP/API |

## Внешняя документация (через @web)

| Тема | URL | Когда использовать |
|---|---|---|
| React Native | https://reactnative.dev/docs/getting-started | UI, компоненты, навигация |
| MobX | https://mobx.js.org/README.html | Store, observer, реактивность |
| mobx-react-lite | https://github.com/mobxjs/mobx-react-lite | observer, hooks |
| Jest | https://jestjs.io/docs/getting-started | Автотесты RN |
| React Native Testing Library | https://callstack.github.io/react-native-testing-library/ | Тесты компонентов |
| Kotlin | https://kotlinlang.org/docs/home.html | Нативный Android |
| Android Developers | https://developer.android.com/docs | SDK, lifecycle, permissions |
| JUnit 5 | https://junit.org/junit5/docs/current/user-guide/ | Android unit-тесты |
| MockK | https://mockk.io/ | Моки в Kotlin |
| vision-camera | https://react-native-vision-camera.com/docs | Камера, сканирование |

## Платформенные ограничения

- **Только Android.** iOS не поддерживается (`PROJECT_DOCS.md`, `.cursorignore`).
- Нативный код: Kotlin (Java только для существующего кода).

## Приоритеты (общие)

1. Critical — блокирует работу приложения
2. High — важный функционал или серьезный баг
3. Medium — улучшения, не блокирующие работу
4. Low — косметика, техдолг без срочности
