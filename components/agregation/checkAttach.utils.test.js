import { sameAggregateCode } from './checkAttach.utils';

describe('checkAttach.utils sameAggregateCode', () => {
  const SSCC20 = '00174185296300147370';
  const SSCC18 = '174185296300147370';
  const KIGU = '0107665585002295215XmHUZ1oImxHT';

  it('совпадает один и тот же SSCC из 20 цифр', () => {
    expect(sameAggregateCode(SSCC20, SSCC20)).toBe(true);
  });

  it('совпадает SSCC 20 и 18 цифр одного кода', () => {
    expect(sameAggregateCode(SSCC20, SSCC18)).toBe(true);
    expect(sameAggregateCode(SSCC18, SSCC20)).toBe(true);
  });

  it('совпадает КИГУ только при точной строке', () => {
    expect(sameAggregateCode(KIGU, KIGU)).toBe(true);
    expect(sameAggregateCode(KIGU, `${KIGU}x`)).toBe(false);
    expect(sameAggregateCode(KIGU, `00${KIGU}`)).toBe(false);
  });

  it('не совпадает при пустом родителе', () => {
    expect(sameAggregateCode(SSCC20, null)).toBe(false);
    expect(sameAggregateCode(SSCC20, '')).toBe(false);
  });

  it('не совпадает с другим SSCC', () => {
    expect(sameAggregateCode(SSCC20, '00174185296300147371')).toBe(false);
  });

  it('не совпадает SSCC с КИГУ', () => {
    expect(sameAggregateCode(SSCC20, KIGU)).toBe(false);
  });
});
