import {
  getStructureByLevel,
  hasNextAggregationLevel,
  shouldPromptAggregationWorkLevelChoice,
  isParallelBuildActive,
  isParallelBuildForNew,
  isParallelBuildForSets,
  shouldUseGroupParentForBuild,
} from './aggregationBuild.utils';

describe('aggregationBuild.utils', () => {
  const structure = [
    { level: 0, name: 'Короб', size: 6 },
    { level: 1, name: 'Паллета', size: 2 },
  ];

  it('getStructureByLevel finds pack by level', () => {
    expect(getStructureByLevel(structure, 1)?.name).toBe('Паллета');
    expect(getStructureByLevel(structure, 9)).toBeUndefined();
  });

  it('hasNextAggregationLevel when L+1 exists', () => {
    expect(hasNextAggregationLevel(structure, 0)).toBe(true);
    expect(hasNextAggregationLevel(structure, 1)).toBe(false);
  });

  it('shouldPromptAggregationWorkLevelChoice when more than one level', () => {
    expect(
      shouldPromptAggregationWorkLevelChoice([{ level: 0, name: 'Короб' }]),
    ).toBe(false);
    expect(shouldPromptAggregationWorkLevelChoice(structure)).toBe(true);
    expect(shouldPromptAggregationWorkLevelChoice([])).toBe(false);
  });

  it('structure levels are not assumed to match array indices', () => {
    const reversed = [
      { level: 1, name: 'Паллета', size: 2, verified: 5 },
      { level: 0, name: 'Короб', size: 6, verified: 3 },
    ];
    expect(getStructureByLevel(reversed, 1)?.verified).toBe(5);
    expect(getStructureByLevel(reversed, 0)?.verified).toBe(3);
  });

  it('isParallelBuildForNew only for new and target L+1', () => {
    expect(
      isParallelBuildForNew({
        typeAggretion: 'new',
        buildTargetLevel: 1,
        workLevel: 0,
      }),
    ).toBe(true);
    expect(
      isParallelBuildForNew({
        typeAggretion: 'new',
        buildTargetLevel: 0,
        workLevel: 0,
      }),
    ).toBe(false);
    expect(
      isParallelBuildForNew({
        typeAggretion: 'serialization',
        buildTargetLevel: 1,
        workLevel: 0,
      }),
    ).toBe(false);
  });

  it('isParallelBuildForSets only for sets new L0 target L1', () => {
    expect(
      isParallelBuildForSets({
        typeSets: 'new',
        buildTargetLevel: 1,
        workLevel: 0,
      }),
    ).toBe(true);
    expect(
      isParallelBuildForSets({
        typeSets: 'check',
        buildTargetLevel: 1,
        workLevel: 0,
      }),
    ).toBe(false);
    expect(
      isParallelBuildForSets({
        typeSets: 'new',
        buildTargetLevel: 0,
        workLevel: 0,
      }),
    ).toBe(false);
  });

  it('isParallelBuildActive merges new and sets', () => {
    expect(
      isParallelBuildActive({
        typeAggretion: 'new',
        typeSets: '',
        buildTargetLevel: 1,
        workLevel: 0,
      }),
    ).toBe(true);
    expect(
      isParallelBuildActive({
        typeAggretion: '',
        typeSets: 'new',
        buildTargetLevel: 1,
        workLevel: 0,
      }),
    ).toBe(true);
  });

  it('shouldUseGroupParentForBuild for serialization L+1 and parallel new', () => {
    expect(
      shouldUseGroupParentForBuild({
        typeAggretion: 'serialization',
        parent: 1,
        buildTargetLevel: null,
        workLevel: 0,
      }),
    ).toBe(true);
    expect(
      shouldUseGroupParentForBuild({
        typeAggretion: 'new',
        parent: 1,
        buildTargetLevel: 1,
        workLevel: 0,
      }),
    ).toBe(true);
    expect(
      shouldUseGroupParentForBuild({
        typeAggretion: 'new',
        parent: 0,
        buildTargetLevel: 1,
        workLevel: 0,
      }),
    ).toBe(false);
    expect(
      shouldUseGroupParentForBuild({
        typeAggretion: 'new',
        parent: 0,
        buildTargetLevel: 0,
        workLevel: 0,
      }),
    ).toBe(false);
    expect(
      shouldUseGroupParentForBuild({
        typeAggretion: '',
        typeSets: 'new',
        parent: 1,
        buildTargetLevel: 1,
        workLevel: 0,
      }),
    ).toBe(true);
  });
});
