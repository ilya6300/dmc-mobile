import {
  codeToOverlayRect,
  isOverlayRectVisible,
  type CodeOverlayRect,
} from './codeOverlayGeometry';

const landscapeFrame = { width: 1280, height: 720 };
const portraitLayout = { w: 360, h: 800 };

describe('codeOverlayGeometry', () => {
  it('maps a landscape frame to a portrait source with one cover scale and center crop', () => {
    const result = codeToOverlayRect(
      {
        value: 'ean',
        type: 'ean-13',
        frame: { x: 100, y: 200, width: 80, height: 40 },
      },
      landscapeFrame,
      portraitLayout,
    );

    expect(result).toEqual({
      value: 'ean',
      type: 'ean-13',
      x: 18,
      y: 125,
      w: 50,
      h: 25,
    });
  });

  it('makes a DataMatrix square without moving its mapped center', () => {
    const mappedBox = codeToOverlayRect(
      {
        value: 'dm',
        type: 'ean-13',
        frame: { x: 200, y: 300, width: 120, height: 60 },
      },
      landscapeFrame,
      portraitLayout,
    );
    const dataMatrix = codeToOverlayRect(
      {
        value: 'dm',
        type: 'data-matrix',
        frame: { x: 200, y: 300, width: 120, height: 60 },
      },
      landscapeFrame,
      portraitLayout,
    );

    expect(dataMatrix?.w).toBe(dataMatrix?.h);
    expect(dataMatrix).not.toBeNull();
    expect(mappedBox).not.toBeNull();
    if (!dataMatrix || !mappedBox) {
      throw new Error('mapped rectangles were not created');
    }
    expect(
      Math.abs(
        dataMatrix.x +
          dataMatrix.w / 2 -
          (mappedBox.x + mappedBox.w / 2),
      ),
    ).toBeLessThanOrEqual(0.5);
    expect(
      Math.abs(
        dataMatrix.y +
          dataMatrix.h / 2 -
          (mappedBox.y + mappedBox.h / 2),
      ),
    ).toBeLessThanOrEqual(0.5);
  });

  it('keeps the final integer DataMatrix center within half a pixel of the mapped center', () => {
    const box = { x: 80, y: 40, width: 20, height: 28 };
    const dataMatrix = codeToOverlayRect(
      {
        value: 'dm-rounding-regression',
        type: 'data-matrix',
        frame: box,
      },
      landscapeFrame,
      portraitLayout,
    );
    const sourceWidth = landscapeFrame.height;
    const sourceHeight = landscapeFrame.width;
    const scale = Math.max(
      portraitLayout.w / sourceWidth,
      portraitLayout.h / sourceHeight,
    );
    const cropX = (sourceWidth * scale - portraitLayout.w) / 2;
    const cropY = (sourceHeight * scale - portraitLayout.h) / 2;
    const mappedCenterX =
      box.x * scale - cropX + (box.width * scale) / 2;
    const mappedCenterY =
      box.y * scale - cropY + (box.height * scale) / 2;

    expect(dataMatrix).not.toBeNull();
    if (!dataMatrix) {
      throw new Error('DataMatrix rectangle was not created');
    }
    expect(dataMatrix.w).toBe(dataMatrix.h);
    expect(
      Math.abs(dataMatrix.x + dataMatrix.w / 2 - mappedCenterX),
    ).toBeLessThanOrEqual(0.5);
    expect(
      Math.abs(dataMatrix.y + dataMatrix.h / 2 - mappedCenterY),
    ).toBeLessThanOrEqual(0.5);
  });

  it.each(['ean-13', 'code-128', 'qr'])(
    'preserves the bounding-box proportions for %s',
    type => {
      const result = codeToOverlayRect(
        {
          value: type,
          type,
          frame: { x: 200, y: 300, width: 120, height: 60 },
        },
        landscapeFrame,
        portraitLayout,
      );

      expect(result?.w).toBe(75);
      expect(result?.h).toBe(38);
    },
  );

  it.each([
    ['left', { x: -20, y: 20, w: 20, h: 20 }],
    ['right', { x: 360, y: 20, w: 20, h: 20 }],
    ['top', { x: 20, y: -20, w: 20, h: 20 }],
    ['bottom', { x: 20, y: 800, w: 20, h: 20 }],
  ])('treats a rect fully outside the %s boundary as invisible', (_side, rect) => {
    expect(
      isOverlayRectVisible(rect as CodeOverlayRect, portraitLayout),
    ).toBe(false);
  });

  it.each([
    ['left', { x: -19, y: 20, w: 20, h: 20 }],
    ['right', { x: 359, y: 20, w: 20, h: 20 }],
    ['top', { x: 20, y: -19, w: 20, h: 20 }],
    ['bottom', { x: 20, y: 799, w: 20, h: 20 }],
  ])('treats a rect intersecting the %s boundary as visible', (_side, rect) => {
    expect(
      isOverlayRectVisible(rect as CodeOverlayRect, portraitLayout),
    ).toBe(true);
  });
});
