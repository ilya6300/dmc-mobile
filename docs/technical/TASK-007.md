# TASK-007: Scroll 2x + skip status

## reportManager

Новый метод `skipStep(stepId, message, detail?)` — статус шага `skip`.

## Test cases

`markAlreadySerializedSkip` в `serializationDbNoAggTestCase.js` и `serializationDbLvl0AggTestCase.js` вызывает `skipStep` вместо `failStep`.

## UI

- `REPORT_SCROLL_MAX_HEIGHT`: `min(windowHeight * 1.1, 1040)`
- `panel.maxHeight`: `92%`
- `computeStepsSummary(steps)` в `stepPresentation.js`:
  - `skip` count
  - `progressPercent = pass / (pass + fail + pending) * 100`
- `TestCard`: серый стиль для `skip`
- `SummaryCard`: отображение ○ skip, progress из `progressPercent`

## Тесты

- `reportManager.test.js` — skipStep
- `stepPresentation.test.js` — computeStepsSummary
- `serializationDbNoAggTestCase.test.js` — expect skipStep × 2
