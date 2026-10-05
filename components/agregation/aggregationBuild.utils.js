/**
 * Утилиты выбора целевого уровня сборки агрегата (режим new).
 */

export const getStructureByLevel = (structureList, level) =>
  structureList?.find(item => Number(item.level) === Number(level));

export const hasNextAggregationLevel = (structureList, currentLevel) =>
  Boolean(getStructureByLevel(structureList, Number(currentLevel) + 1));

export const isParallelBuildForNew = ({
  typeAggretion,
  buildTargetLevel,
  workLevel,
}) =>
  typeAggretion === 'new' &&
  buildTargetLevel !== null &&
  buildTargetLevel !== undefined &&
  Number(buildTargetLevel) === Number(workLevel) + 1;

/** Источник вложенных кодов для build_aggregate (groupParent vs group). */
export const shouldUseGroupParentForBuild = ({
  typeAggretion,
  parent,
  buildTargetLevel,
  workLevel,
}) => {
  if (Number(parent) === 1 && typeAggretion === 'serialization') {
    return true;
  }
  return (
    isParallelBuildForNew({
      typeAggretion,
      buildTargetLevel,
      workLevel,
    }) && Number(parent) === Number(buildTargetLevel)
  );
};
