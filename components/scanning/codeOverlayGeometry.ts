export type CameraLayoutDimensions = {
  w?: number;
  h?: number;
};

type CodeFrame = {
  x: number;
  y: number;
  width: number;
  height: number;
};

type ScannedCode = {
  value?: string | null;
  type: string;
  frame?: CodeFrame;
};

type ScannerFrame = {
  width: number;
  height: number;
};

export type CodeOverlayRect = {
  value: string;
  type: string;
  x: number;
  y: number;
  w: number;
  h: number;
};

const isPositiveFinite = (value: number | undefined): value is number =>
  typeof value === 'number' && Number.isFinite(value) && value > 0;

const isFiniteCoordinate = (value: number): boolean => Number.isFinite(value);

export const codeToOverlayRect = (
  code: ScannedCode,
  frame: ScannerFrame,
  layout: CameraLayoutDimensions,
): CodeOverlayRect | null => {
  const box = code.frame;
  if (
    code.value == null ||
    !box ||
    !isPositiveFinite(frame.width) ||
    !isPositiveFinite(frame.height) ||
    !isPositiveFinite(layout.w) ||
    !isPositiveFinite(layout.h) ||
    !isFiniteCoordinate(box.x) ||
    !isFiniteCoordinate(box.y) ||
    !isPositiveFinite(box.width) ||
    !isPositiveFinite(box.height)
  ) {
    return null;
  }

  const sourceWidth = frame.width > frame.height ? frame.height : frame.width;
  const sourceHeight = frame.width > frame.height ? frame.width : frame.height;
  const scale = Math.max(layout.w / sourceWidth, layout.h / sourceHeight);
  const cropX = (sourceWidth * scale - layout.w) / 2;
  const cropY = (sourceHeight * scale - layout.h) / 2;

  let x = box.x * scale - cropX;
  let y = box.y * scale - cropY;
  let width = box.width * scale;
  let height = box.height * scale;

  if (code.type === 'data-matrix') {
    const centerX = x + width / 2;
    const centerY = y + height / 2;
    const roundedSide = Math.round(Math.max(width, height));
    x = Math.round(centerX - roundedSide / 2);
    y = Math.round(centerY - roundedSide / 2);
    width = roundedSide;
    height = roundedSide;
  }

  return {
    value: String(code.value),
    type: String(code.type),
    x: Math.round(x),
    y: Math.round(y),
    w: Math.round(width),
    h: Math.round(height),
  };
};

export const isOverlayRectVisible = (
  rect: Pick<CodeOverlayRect, 'x' | 'y' | 'w' | 'h'>,
  layout: CameraLayoutDimensions,
): boolean => {
  if (!isPositiveFinite(layout.w) || !isPositiveFinite(layout.h)) {
    return false;
  }

  const right = rect.x + rect.w;
  const bottom = rect.y + rect.h;
  return right > 0 && bottom > 0 && rect.x < layout.w && rect.y < layout.h;
};
