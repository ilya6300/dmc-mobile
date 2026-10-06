# SPEC.md — параллельная сборка набор L0 + агрегат L1 (TASK-011)

**План:** parallel_sets L0+L1  
**Статус:** DONE

## Scope

- `type_sets === 'new'`, work level 0, parallel target level 1 only.
- L0: `state_sets` flow unchanged.
- L1: reuse `aggregationBuildTargetLevel`, `groupParent`, `printCodeAggregation(1)`, `finishParallelParentAfterBuild`.
- Start: `SetsStart` — `getDimensions` + `QueryAggregationLevelChoice` (minimal gates).
- Do not set `type_aggretion = 'new'` for bundles.

## Utils

- `isParallelBuildForSets`, `isParallelBuildActive`, extended `shouldUseGroupParentForBuild` with `typeSets`.

## Store

- `isParallelBuildActive()` — new + sets.
- `addDMGroupParent`, `finishParallelParentAfterBuild`, `printCodeAggregation` (skipAutoNext), `nextAggregation` (finish parallel for sets).

## `parallelBuildAfterUnit.js`

Shared post-unit chain; `setsPayload: { type: 'sets' }` for L0.

## UI

- `SetsStart`, `SetNew`, `ParallelBuildParentPanel`, optional `wording="sets"` on level choice.

## API

- `build_aggregate`: `shouldUseGroupParentForBuild` + clearParentBuffer for sets parallel.
