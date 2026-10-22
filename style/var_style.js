export const blackBack = 'black';

export const whiteBack = 'white';

const DEFAULT_ELEMENT_COLOR = '#2196f3';

export let mastBlue = DEFAULT_ELEMENT_COLOR;

export let mastBlue65 = '#2196f399';

export let mastBlue85 = '#2195f3d3';

export const mastYellow = '#ffc107';

export const tasksGreen = '#28ad0d';

export const error = '#df2727';

export const my_lite_grey = '#676666';

export const greenSelect = '#28ad0d';

/** Нормализует hex (#RRGGBB). */

export function normalizeElementColor(hex) {
  if (!hex) {
    return DEFAULT_ELEMENT_COLOR;
  }

  let value = String(hex).trim();

  if (!value.startsWith('#')) {
    value = `#${value}`;
  }

  return value.toLowerCase();
}

/** Обновляет mastBlue, mastBlue65 (#RRGGBB99), mastBlue85 (#RRGGBBd3). */

export function applyElementColors(hex) {
  const base = normalizeElementColor(hex);

  const rgb = base.slice(1);

  if (rgb.length !== 6) {
    return;
  }

  mastBlue = base;

  mastBlue65 = `#${rgb}99`;

  mastBlue85 = `#${rgb}d3`;
}
