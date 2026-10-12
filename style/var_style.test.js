import {
  applyElementColors,
  mastBlue,
  mastBlue65,
  mastBlue85,
  normalizeElementColor,
} from './var_style';

describe('var_style element colors', () => {
  afterEach(() => {
    applyElementColors('#2196f3');
  });

  it('normalizeElementColor adds # and lowercases', () => {
    expect(normalizeElementColor('FF9800')).toBe('#ff9800');
    expect(normalizeElementColor('#FF9800')).toBe('#ff9800');
  });

  it('applyElementColors sets mastBlue and alpha variants', () => {
    applyElementColors('#FF9800');
    expect(mastBlue).toBe('#ff9800');
    expect(mastBlue65).toBe('#ff980099');
    expect(mastBlue85).toBe('#ff9800d3');
  });
});
