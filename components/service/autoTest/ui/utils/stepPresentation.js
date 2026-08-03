export const parseAssertionPairs = text => {
  if (!text) {
    return [];
  }
  const pairs = [];
  const regex =
    /([\w.]+(?:\[\d+\]\.\w+)*): ожидалось "([^"]*)", получено "([^"]*)"/g;
  let match = regex.exec(text);
  while (match) {
    pairs.push({
      label: match[1],
      expected: match[2],
      actual: match[3],
    });
    match = regex.exec(text);
  }
  return pairs;
};

export const buildDmCounterTable = (message, errorDetail) => {
  const pairs = [
    ...parseAssertionPairs(message),
    ...parseAssertionPairs(errorDetail),
  ];
  const uiPair = pairs.find(pair => pair.label === 'count_verification');
  const dbPair = pairs.find(pair => pair.label === 'checkCountDM.verified');
  if (!uiPair && !dbPair) {
    return null;
  }
  const expected = uiPair?.expected ?? dbPair?.expected ?? '—';
  const ui = uiPair?.actual ?? '—';
  const db = dbPair?.actual ?? '—';
  const uiMatch = ui === expected;
  const dbMatch = db === expected;
  return {
    title: 'Счетчик верифицированных кодов',
    expected,
    ui,
    db,
    uiMatch,
    dbMatch,
    allMatch: uiMatch && dbMatch,
  };
};

export const buildLevel0CounterTable = (message, errorDetail) => {
  const pairs = [
    ...parseAssertionPairs(message),
    ...parseAssertionPairs(errorDetail),
  ];
  const uiPair = pairs.find(
    pair => pair.label.startsWith('structure_list_aggregation'),
  );
  const dbPair = pairs.find(pair => pair.label === 'checkCountAggr.verified');
  if (!uiPair && !dbPair) {
    return null;
  }
  const expected = uiPair?.expected ?? dbPair?.expected ?? '—';
  const ui = uiPair?.actual ?? '—';
  const db = dbPair?.actual ?? '—';
  const uiMatch = ui === expected;
  const dbMatch = db === expected;
  return {
    title: 'Счетчик агрегатов 0 уровня',
    expected,
    ui,
    db,
    uiMatch,
    dbMatch,
    allMatch: uiMatch && dbMatch,
  };
};

export const extractCounterFromMessage = message => {
  if (!message) {
    return null;
  }
  const verifiedMatch = message.match(/counters\.dm\.verified=(\d+)/);
  const level0Match = message.match(/level_0\.verified=(\d+)/);
  if (verifiedMatch) {
    return {
      title: 'Счетчик верифицированных кодов',
      expected: verifiedMatch[1],
      ui: verifiedMatch[1],
      db: verifiedMatch[1],
      uiMatch: true,
      dbMatch: true,
      allMatch: true,
    };
  }
  if (level0Match) {
    return {
      title: 'Счетчик агрегатов 0 уровня',
      expected: level0Match[1],
      ui: level0Match[1],
      db: level0Match[1],
      uiMatch: true,
      dbMatch: true,
      allMatch: true,
    };
  }
  return null;
};

export const getCounterTableForStep = step => {
  const failTable =
    buildDmCounterTable(step.message, step.errorDetail) ||
    buildLevel0CounterTable(step.message, step.errorDetail);
  if (failTable) {
    return failTable;
  }
  return extractCounterFromMessage(step.message);
};

export const parseErrorSections = errorDetail => {
  if (!errorDetail) {
    return [];
  }
  const sectionNames = ['Raw response', 'SQL', 'HTTP', 'Stack'];
  const sections = [];
  let remaining = errorDetail;

  sectionNames.forEach(name => {
    const idx = remaining.indexOf(name);
    if (idx === -1) {
      return;
    }
    const nextHeaders = sectionNames
      .map(header => remaining.indexOf(header, idx + name.length))
      .filter(pos => pos > idx);
    const end = nextHeaders.length ? Math.min(...nextHeaders) : remaining.length;
    const content = remaining.slice(idx + name.length, end).trim();
    if (content) {
      sections.push({ title: name, content });
    }
  });

  if (!sections.length) {
    const lines = errorDetail.split('\n');
    const reason = lines[0]?.trim();
    const rest = lines.slice(1).join('\n').trim();
    if (reason) {
      sections.push({ title: 'Причина', content: reason });
    }
    if (rest) {
      sections.push({ title: 'Подробности', content: rest });
    }
  }

  return sections;
};

export const getStepReason = step => {
  if (!step) {
    return '';
  }
  if (step.status === 'pass') {
    return step.message || 'Проверка успешна';
  }
  const firstLine = (step.message || '').split('\n')[0];
  if (firstLine) {
    return firstLine;
  }
  return step.errorDetail?.split('\n')[0] || 'Ошибка';
};

export const formatDuration = durationMs => {
  if (!durationMs || durationMs < 1000) {
    return `${durationMs || 0} ms`;
  }
  return `${(durationMs / 1000).toFixed(1)} s`;
};

export const groupStepsByTestCase = (steps, testCaseLabels) => {
  const groups = new Map();
  steps.forEach(step => {
    const id = step.testCaseId || 'unknown';
    if (!groups.has(id)) {
      groups.set(id, {
        testCaseId: id,
        label: testCaseLabels[id] || id,
        steps: [],
      });
    }
    groups.get(id).steps.push(step);
  });
  return Array.from(groups.values());
};

export const computeStepsSummary = steps => {
  const pass = steps.filter(step => step.status === 'pass').length;
  const fail = steps.filter(step => step.status === 'fail').length;
  const pending = steps.filter(step => step.status === 'pending').length;
  const skip = steps.filter(step => step.status === 'skip').length;
  const total = steps.length;
  const actionable = pass + fail + pending;
  const progressPercent =
    actionable > 0 ? Math.round((pass / actionable) * 100) : 0;
  return { pass, fail, pending, skip, total, actionable, progressPercent };
};

export const buildReportText = (steps, summary, taskid, runStatus) => {
  const lines = [
    'Автотест DMC Mobile',
    `Task: ${taskid || '—'}`,
    `Статус: ${runStatus}`,
    `Всего: ${summary.total} | PASS: ${summary.pass} | FAIL: ${summary.fail}${
      summary.skip > 0 ? ` | SKIP: ${summary.skip}` : ''
    }`,
    '',
  ];
  steps.forEach(step => {
    const icon =
      step.status === 'pass'
        ? '✔'
        : step.status === 'fail'
        ? '✖'
        : step.status === 'skip'
        ? '○'
        : '…';
    lines.push(`${icon} [${step.testCaseId}] ${step.stepName}`);
    lines.push(`  Статус: ${step.status}`);
    if (step.message) {
      lines.push(`  ${step.message}`);
    }
    if (step.errorDetail) {
      lines.push(`  ${step.errorDetail}`);
    }
    lines.push('');
  });
  return lines.join('\n');
};
