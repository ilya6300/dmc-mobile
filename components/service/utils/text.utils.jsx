export const TEXT_LIMIT = { BUTTON: 30, INLINE: 22, LABEL: 38 };

export const truncateText = (text, maxLength, suffix = '...') => {
  if (text == null) {
    return '';
  }
  const str = String(text);
  if (str.length <= maxLength) {
    return str;
  }
  return `${str.slice(0, maxLength)}${suffix}`;
};

export const getMaxCharsForWidth = (
  width,
  { ratio = 0.85, charWidth = 9 } = {},
) => Math.max(12, Math.floor((width * ratio) / charWidth));

/** Сокращение title кнопки под ширину экрана ТСД (min 320px ≈ 30 символов). */
export const truncateForButton = (text, screenWidth) =>
  truncateText(text, getMaxCharsForWidth(screenWidth ?? 320));
