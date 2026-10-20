import { parseGs1Weight } from './gs1Weight';

const GS = '\x1D';

describe('parseGs1Weight', () => {
  it.each([
    ['3100', '000123', 123000],
    ['3101', '000123', 12300],
    ['3102', '000123', 1230],
    ['3103', '000123', 123],
    ['3104', '001230', 123],
    ['3105', '012300', 123],
  ])('преобразует %s N6 в целые граммы', (ai, rawN6, grams) => {
    const result = parseGs1Weight(`${ai}${rawN6}`);

    expect(result).toEqual({
      found: true,
      valid: true,
      ai,
      decimalPlaces: Number(ai[3]),
      rawN6,
      grams,
      error: null,
    });
  });

  it.each([
    ['310300123', 'N5'],
    ['31030001234', 'N7'],
    ['310300A123', 'нецифровое N6'],
  ])('отклоняет %s как %s', source => {
    expect(parseGs1Weight(source)).toMatchObject({
      found: true,
      valid: false,
      error: 'INVALID_LENGTH',
    });
  });

  it.each(['3104001231', '3105012301'])(
    'отклоняет %s, если вес нельзя представить целыми граммами',
    source => {
      expect(parseGs1Weight(source)).toMatchObject({
        found: true,
        valid: false,
        error: 'NON_INTEGER_GRAMS',
      });
    },
  );

  it.each([
    [`93abc${GS}3103000123`, '3103'],
    [`3103000123${GS}93abc`, '3103'],
    [`93abc${GS}3103000123${GS}`, '3103'],
    [`91abcd${GS}92efgh${GS}3103000123`, '3103'],
  ])('распознаёт вес только на GS-границе: %s', (source, ai) => {
    expect(parseGs1Weight(source)).toMatchObject({
      found: true,
      valid: true,
      ai,
      grams: 123,
    });
  });

  it.each([
    '93SERIAL3103000123',
    `93SERIAL3103000123${GS}91ABCD`,
    `91ABC3104001230XYZ${GS}93TEST`,
  ])('не принимает AI-подобные цифры внутри значения: %s', source => {
    expect(parseGs1Weight(source)).toMatchObject({
      found: false,
      valid: true,
      grams: null,
    });
  });

  it('отклоняет несколько весовых AI', () => {
    expect(
      parseGs1Weight(`3103000123${GS}933103000999${GS}3104001230`),
    ).toMatchObject({
      found: true,
      valid: false,
      error: 'MULTIPLE_WEIGHT_AI',
    });
  });
});
