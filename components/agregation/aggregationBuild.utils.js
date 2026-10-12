/**
 * Утилиты выбора целевого уровня сборки агрегата (режим new) и наборов (L0+L1).
 */

export const getStructureByLevel = (structureList, level) =>
  structureList?.find(item => Number(item.level) === Number(level));

export const hasNextAggregationLevel = (structureList, currentLevel) =>
  Boolean(getStructureByLevel(structureList, Number(currentLevel) + 1));

/** Несколько уровней в структуре задания — нужен экран «Какой уровень будем собирать?». */
export const shouldPromptAggregationWorkLevelChoice = structureList =>
  (structureList?.length ?? 0) > 1;

export const isParallelBuildForNew = ({
  typeAggretion,
  buildTargetLevel,
  workLevel,
}) =>
  typeAggretion === 'new' &&
  buildTargetLevel !== null &&
  buildTargetLevel !== undefined &&
  Number(buildTargetLevel) === Number(workLevel) + 1;

export const isParallelBuildForSets = ({
  typeSets,
  buildTargetLevel,
  workLevel,
}) =>
  typeSets === 'new' &&
  buildTargetLevel !== null &&
  buildTargetLevel !== undefined &&
  Number(workLevel) === 0 &&
  Number(buildTargetLevel) === 1;

export const isParallelBuildActive = ({
  typeAggretion,
  typeSets,
  buildTargetLevel,
  workLevel,
}) =>
  isParallelBuildForNew({ typeAggretion, buildTargetLevel, workLevel }) ||
  isParallelBuildForSets({ typeSets, buildTargetLevel, workLevel });

/** Источник вложенных кодов для build_aggregate (groupParent vs group). */
export const shouldUseGroupParentForBuild = ({
  typeAggretion,
  typeSets,
  parent,
  buildTargetLevel,
  workLevel,
}) => {
  if (Number(parent) === 1 && typeAggretion === 'serialization') {
    return true;
  }
  return (
    isParallelBuildActive({
      typeAggretion,
      typeSets,
      buildTargetLevel,
      workLevel,
    }) && Number(parent) === Number(buildTargetLevel)
  );
};

/** Текст подтверждения неполного агрегата (ModalUI_noAbs_v1). */
export const formatIncompleteParentAggregateModalText = countInfo =>
  `«Собрать» — агрегат собран не полностью (${countInfo}). Если вы уверены, что хотите закрыть неполный агрегат, нажмите «Собрать».`;

/** Подтверждение «Собрать» на экране агрегации (полный / неполный текущий уровень). */
export const formatDiscrepancyFinishModalText = (counter, size) => {
  if (counter !== size) {
    return formatIncompleteParentAggregateModalText(`${counter} из ${size}`);
  }
  return '«Собрать» — собрать агрегат';
};
