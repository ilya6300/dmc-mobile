const registry = new Map();

export const registerTestCase = testCase => {
  registry.set(testCase.id, testCase);
};

export const getTestCases = ids => {
  if (ids?.length) {
    return ids.map(id => registry.get(id)).filter(Boolean);
  }
  return [...registry.values()];
};
