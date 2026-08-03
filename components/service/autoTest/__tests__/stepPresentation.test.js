import {
  buildDmCounterTable,
  buildLevel0CounterTable,
  buildReportText,
  computeStepsSummary,
  formatDuration,
  getCounterTableForStep,
  groupStepsByTestCase,
  parseAssertionPairs,
  parseErrorSections,
} from '../ui/utils/stepPresentation';

describe('stepPresentation', () => {
  it('должен парсить пары assert из текста', () => {
    const pairs = parseAssertionPairs(
      'count_verification: ожидалось "9", получено "8"',
    );
    expect(pairs).toEqual([
      { label: 'count_verification', expected: '9', actual: '8' },
    ]);
  });

  it('должен строить таблицу счётчика DM', () => {
    const table = buildDmCounterTable(
      'count_verification: ожидалось "9", получено "8"',
      'checkCountDM.verified: ожидалось "9", получено "9"',
    );
    expect(table).toMatchObject({
      expected: '9',
      ui: '8',
      db: '9',
      uiMatch: false,
      dbMatch: true,
      allMatch: false,
    });
  });

  it('должен строить таблицу level_0', () => {
    const table = buildLevel0CounterTable(
      'structure_list_aggregation[0].verified: ожидалось "2", получено "2"',
      'checkCountAggr.verified: ожидалось "2", получено "1"',
    );
    expect(table).toMatchObject({
      expected: '2',
      ui: '2',
      db: '1',
      allMatch: false,
    });
  });

  it('должен извлекать счётчик из pass message', () => {
    const table = getCounterTableForStep({
      status: 'pass',
      message: 'counters.dm.verified=5 | state.count_verification=5',
    });
    expect(table?.expected).toBe('5');
    expect(table?.allMatch).toBe(true);
  });

  it('должен группировать шаги по test case', () => {
    const groups = groupStepsByTestCase(
      [
        { testCaseId: 'dm-info', stepName: 'A' },
        { testCaseId: 'serialization-db-no-agg', stepName: 'B' },
      ],
      { 'dm-info': 'Информация по коду' },
    );
    expect(groups.length).toBe(2);
    expect(groups[0].label).toBe('Информация по коду');
  });

  it('должен форматировать длительность', () => {
    expect(formatDuration(120)).toBe('120 ms');
    expect(formatDuration(1500)).toBe('1.5 s');
  });

  it('должен парсить секции ошибки', () => {
    const sections = parseErrorSections('Причина ошибки\nStack\nline1\nline2');
    expect(sections.length).toBeGreaterThan(0);
  });

  it('должен строить текст отчёта', () => {
    const text = buildReportText(
      [{ testCaseId: 'dm-info', stepName: 'Шаг', status: 'pass', message: 'OK' }],
      computeStepsSummary([
        { status: 'pass' },
      ]),
      '123',
      'completed',
    );
    expect(text).toContain('Task: 123');
    expect(text).toContain('Шаг');
  });

  it('должен считать progress без skip', () => {
    const summary = computeStepsSummary([
      { status: 'pass' },
      { status: 'pass' },
      { status: 'skip' },
      { status: 'fail' },
    ]);
    expect(summary.skip).toBe(1);
    expect(summary.progressPercent).toBe(67);
  });
});
