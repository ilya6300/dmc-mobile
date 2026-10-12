# SPEC.md — HeaderInfoBar: свайп вверх → ModalUI_v1 (TASK-013)

**Статус:** ARCHITECTURE

## Scope

Файл: `components/UI/HeaderInfoBar.jsx` только.

## Текущее поведение

- Активные индикаторы (`active === true`) ренерятся как `Pressable` + `Text`.
- `onPressIn` / `onPressOut` переключают `activeInfo` у элемента; абсолютный `MyText` показывает одно описание.

## Целевое поведение

1. Убрать `Pressable` и переключение `activeInfo`; убрать всплывающий `barTextInfo`.
2. Область бара (контейнер с индикаторами) — жест **свайп вверх** (`PanResponder`, порог ~25–30 px, вертикаль преобладает над горизонталью).
3. При успешном свайпе — `ModalUI_v1` с `flag` / `setFlag` локального state.
4. Контент модалки: для каждого элемента `listBar` с `active === true` — краткий заголовок (`nameBar`) и текст `info` (стиль согласован с другими модалками: `MyText` / `Text`, цвет темы через `async_state.black_theme` при необходимости).
5. Свайп открытия только если есть хотя бы один активный индикатор (пустая модалка не нужна).

## Данные

Структура элементов `listBar` без поля `activeInfo` (удалить из state).

## UI / Design

- Индикаторы визуально как сейчас (`barText`, `tasksGreen`).
- Модалка — нижний sheet как в `DiagnosticNet_v2` / статистика портов в `ConteinerApp`.
- Список в модалке с отступами между пунктами.

## Риски

- Конфликт жестов с родительским скроллом — маловероятно (бар в футере `DeviceInfo`); при необходимости `onStartShouldSetPanResponderCapture` не использовать без нужды.

## Документация

- @docs `components/UI/HeaderInfoBar.jsx`
- @docs `components/UI/modal/ModalUI_v1.jsx`
- @docs `components/device/DiagnosticNet_v2.jsx` (пример контента модалки)
