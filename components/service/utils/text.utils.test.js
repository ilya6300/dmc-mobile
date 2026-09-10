import {
  TEXT_LIMIT,
  truncateText,
  truncateForButton,
  getMaxCharsForWidth,
} from './text.utils';

describe('TEXT_LIMIT', () => {
  it('должен содержать константы BUTTON, INLINE и LABEL', () => {
    expect(TEXT_LIMIT).toEqual({
      BUTTON: 30,
      INLINE: 22,
      LABEL: 38,
    });
  });
});

describe('truncateText', () => {
  it('должен возвращать короткий текст без изменений', () => {
    const text = 'Короткий текст';

    expect(truncateText(text, 20)).toBe(text);
  });

  it('должен обрезать длинный текст и добавлять суффикс ...', () => {
    const text = 'abcdefghijklmnopqrstuvwxyz';

    expect(truncateText(text, 10)).toBe('abcdefghij...');
  });

  it('должен возвращать пустую строку для null', () => {
    expect(truncateText(null, 10)).toBe('');
  });

  it('должен возвращать пустую строку для undefined', () => {
    expect(truncateText(undefined, 10)).toBe('');
  });

  it('должен возвращать пустую строку для пустой строки', () => {
    expect(truncateText('', 10)).toBe('');
  });
});

describe('truncateForButton', () => {
  it('должен сокращать длинный текст по ширине экрана', () => {
    const longName = 'Упаковка "Деус Вода Минеральная" 1.5л';

    expect(truncateForButton(longName, 320).length).toBeLessThanOrEqual(33);
    expect(truncateForButton(longName, 320)).toMatch(/\.\.\.$/);
  });

  it('должен возвращать короткий текст без изменений', () => {
    expect(truncateForButton('Короб', 320)).toBe('Короб');
  });

  it('должен использовать min ширину 320 при отсутствии screenWidth', () => {
    expect(truncateForButton('abcdefghijklmnopqrstuvwxyz0123456789')).toBe(
      'abcdefghijklmnopqrstuvwxyz0123...',
    );
  });
});

describe('getMaxCharsForWidth', () => {
  it('должен возвращать минимум 12 символов при малой ширине', () => {
    expect(getMaxCharsForWidth(0)).toBe(12);
    expect(getMaxCharsForWidth(100)).toBe(12);
  });

  it('должен масштабировать количество символов при увеличении ширины', () => {
    expect(getMaxCharsForWidth(200)).toBe(18);
    expect(getMaxCharsForWidth(300)).toBe(28);
  });

  it('должен учитывать переданные ratio и charWidth', () => {
    expect(
      getMaxCharsForWidth(200, { ratio: 1, charWidth: 10 }),
    ).toBe(20);
  });
});
