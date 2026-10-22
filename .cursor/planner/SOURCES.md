# Реестр документации DMC Mobile

> Справочник проектных и внешних источников. Planner и Architect дополняют этот файл при появлении новых источников (через Orchestrator).

## Проектная документация

| Документ | Путь | Когда использовать |
|---|---|---|
| Обзор проекта | `PROJECT_DOCS.md` | Только после завершения задачи (Technical Documentation Writer) |
| Версии приложения | `components/service/state/state_version.jsx` | Задачи с версионированием |
| API конфигурация | `components/service/api/api.config.jsx` | Задачи с HTTP/API |
| Списание (UI) | `components/write_off/WriteOff.jsx` | TASK-007, сканирование для withdrawal |
| Списание (resolver) | `components/write_off/writeOffResolveUnknownCode.js` | TASK-007, GTIN вне БД |
| Классификация кода | `components/service/state/state_structure_dm.js` (`identifyCode`) | GTIN, тип DataMatrix |
| Парсинг DM | `components/service/state/state_scan_code.jsx` (`checkDmCode`) | GTIN fallback, `isDM` |
| Продукт по GTIN | `components/service/api/api.request.jsx` (`getGtin` → `products/{gtin}`) | TASK-007, TASK-008 |
| Создание КМ в БД | `components/service/api/api.request.jsx` (`postDM` → `POST dm`) | TASK-008 |
| Образец postDM (наборы) | `components/sets/SetNew.jsx` | TASK-008, payload хвостов |
| Цепочка предков (utils) | `components/scanning/parentChainUtils.js` | TASK-015 |
| Таблица предков | `components/scanning/ParentAggregateChainTable.jsx` | TASK-015 |
| Поиск агрегата (utils) | `components/agregation/aggregationSearch.utils.js` | TASK-017 |
| Поиск агрегата (экран) | `components/agregation/AggregationSearch.jsx` | TASK-017 |

## Внешняя документация (через @web)

| Тема | URL | Когда использовать |
|---|---|---|
| React Native | https://reactnative.dev/docs/getting-started | UI, компоненты, навигация |
| MobX | https://mobx.js.org/README.html | Store, observer, реактивность |
| mobx-react-lite | https://github.com/mobxjs/mobx-react-lite | observer, hooks |
| Jest | https://jestjs.io/docs/getting-started | Автотесты RN |
| React Native Testing Library | https://callstack.github.io/react-native-testing-library/ | Тесты компонентов |
| GS1 AI 3100–3105 | https://ref.gs1.org/ai/3100, https://ref.gs1.org/ai/3101, https://ref.gs1.org/ai/3102, https://ref.gs1.org/ai/3103, https://ref.gs1.org/ai/3104, https://ref.gs1.org/ai/3105 | TASK-014: формат N6 и десятичная позиция весовых AI |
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
