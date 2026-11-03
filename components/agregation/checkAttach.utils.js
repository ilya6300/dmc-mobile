export const REG_SSCC18 = /^\d{18}$/;
export const REG_SSCC20 = /^\d{20}$/;

/**
 * Сравнение отсканированного агрегата (корень проверки) с родителем из цепочки.
 * Не-SSCC — только точное совпадение строк.
 * SSCC — также пары 18/20 цифр с префиксом 00.
 */
export const sameAggregateCode = (scannedAggregate, candidate) => {
  if (
    candidate === null ||
    candidate === undefined ||
    candidate === '' ||
    scannedAggregate === null ||
    scannedAggregate === undefined ||
    scannedAggregate === ''
  ) {
    return false;
  }
  const root = String(scannedAggregate).trim();
  const parent = String(candidate).trim();
  if (root === parent) {
    return true;
  }
  const rootIsSscc = REG_SSCC18.test(root) || REG_SSCC20.test(root);
  if (!rootIsSscc) {
    return false;
  }
  if (parent === `00${root}` || root === `00${parent}`) {
    return true;
  }
  const rootNo00 = root.replace(/^00/, '');
  const parentNo00 = parent.replace(/^00/, '');
  return rootNo00 === parentNo00;
};
