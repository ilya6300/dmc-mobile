import {
  registerTestCase,
  getTestCases,
} from '../cases/testCaseRegistry';

describe('testCaseRegistry', () => {
  const caseA = { id: 'registry-test-a', name: 'Case A', run: jest.fn() };
  const caseB = { id: 'registry-test-b', name: 'Case B', run: jest.fn() };

  beforeEach(() => {
    registerTestCase(caseA);
    registerTestCase(caseB);
  });

  describe('registerTestCase', () => {
    it('должен регистрировать тест-кейс по id', () => {
      const cases = getTestCases(['registry-test-a']);
      expect(cases).toHaveLength(1);
      expect(cases[0].id).toBe('registry-test-a');
    });

    it('должен перезаписывать тест-кейс с тем же id', () => {
      const updated = { id: 'registry-test-a', name: 'Updated', run: jest.fn() };
      registerTestCase(updated);
      const cases = getTestCases(['registry-test-a']);
      expect(cases[0].name).toBe('Updated');
    });
  });

  describe('getTestCases', () => {
    it('должен возвращать кейсы по списку id', () => {
      const cases = getTestCases(['registry-test-a', 'registry-test-b']);
      expect(cases.map(c => c.id)).toEqual(['registry-test-a', 'registry-test-b']);
    });

    it('должен фильтровать несуществующие id', () => {
      const cases = getTestCases(['registry-test-a', 'missing-id']);
      expect(cases).toHaveLength(1);
      expect(cases[0].id).toBe('registry-test-a');
    });

    it('должен возвращать все зарегистрированные кейсы без фильтра', () => {
      const cases = getTestCases();
      expect(cases.some(c => c.id === 'registry-test-a')).toBe(true);
      expect(cases.some(c => c.id === 'registry-test-b')).toBe(true);
    });

    it('должен возвращать все кейсы при пустом списке id (length=0)', () => {
      const cases = getTestCases([]);
      expect(cases.some(c => c.id === 'registry-test-a')).toBe(true);
      expect(cases.some(c => c.id === 'registry-test-b')).toBe(true);
    });
  });
});
