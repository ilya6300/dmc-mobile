import React from 'react';
import TestRenderer, {
  act,
  type ReactTestInstance,
  type ReactTestRenderer,
} from 'react-test-renderer';

type ScannerCallback = (
  codes: Array<{
    value: string;
    type: string;
    frame: { x: number; y: number; width: number; height: number };
  }>,
  frame: { width: number; height: number },
) => void;

type MockAsyncState = {
  scan_camera: boolean;
  array_scan_camera: boolean;
  auto_camera: boolean;
};

type Overlay = {
  id: string;
  x: number;
  y: number;
  w: number;
  h: number;
};

let mockScannerCallback: ScannerCallback | undefined;

jest.mock('mobx-react-lite', () => ({
  observer: (component: unknown) => component,
}));

jest.mock('react-native-vision-camera', () => {
  const ReactModule = require('react');
  const { View } = require('react-native');
  return {
    Camera: (props: {
      onLayout: (event: unknown) => void;
      androidPreviewViewType?: string;
    }) =>
      ReactModule.createElement(View, {
        testID: 'mock-camera',
        onLayout: props.onLayout,
        androidPreviewViewType: props.androidPreviewViewType,
      }),
    useCameraDevice: () => ({ id: 'back' }),
    useCameraPermission: () => ({
      hasPermission: true,
      requestPermission: jest.fn(),
    }),
    useCodeScanner: (config: { onCodeScanned: ScannerCallback }) => {
      mockScannerCallback = config.onCodeScanned;
      return config;
    },
  };
});

jest.mock('../UI/ScanBtn', () => ({
  ScanBtn: () => null,
}));

jest.mock('../service/state/async_state', () => ({
  __esModule: true,
  default: {
    scan_camera: true,
    array_scan_camera: true,
    auto_camera: false,
    black_theme: false,
  },
}));

jest.mock('../service/state/state', () => ({
  __esModule: true,
  default: {
    appActive: true,
    wDisplay: 360,
    hDisplay: 800,
    setParameters: jest.fn(),
    writeScanMessage: jest.fn(),
  },
}));

jest.mock('../service/state/state_scan_code', () => ({
  __esModule: true,
  default: {
    scaningCode: jest.fn(value => ({ dm: value })),
  },
}));

jest.mock('./arrayScanSession', () => ({
  ARRAY_CODE_SESSION_STALE_MS: 5000,
  pruneStaleArrayCodeSessions: jest.fn(() => []),
  touchArrayCodeSessionsFromFrame: jest.fn(),
  shouldDispatchSingleScanCode: (code: { value?: string; type?: string }) => {
    if (code?.value == null) {
      return false;
    }
    const type = String(code.type ?? '').toLowerCase();
    if (type === 'data-matrix' || type.includes('matrix')) {
      return true;
    }
    if (type === 'code-128' || type.includes('128')) {
      return true;
    }
    return String(code.value).startsWith('01');
  },
}));

jest.mock('./CodeOverlayLayer', () => {
  const ReactModule = require('react');
  const { View } = require('react-native');
  return {
    __esModule: true,
    default: (props: Record<string, unknown>) =>
      ReactModule.createElement(View, {
        ...props,
        testID: 'mock-overlay-layer',
      }),
  };
});

import async_state from '../service/state/async_state';
import {
  ARRAY_CODE_SESSION_STALE_MS,
  pruneStaleArrayCodeSessions,
  touchArrayCodeSessionsFromFrame,
} from './arrayScanSession';
import QRScan from './QRScan';

const mockAsyncState = async_state as unknown as MockAsyncState;
const mockPruneStaleArrayCodeSessions = jest.mocked(
  pruneStaleArrayCodeSessions,
);
const mockTouchArrayCodeSessionsFromFrame = jest.mocked(
  touchArrayCodeSessionsFromFrame,
);
const scannerFrame = { width: 1280, height: 720 };

const code = (
  value: string,
  x: number,
  y = 200,
  width = 40,
  height = 40,
) => ({
  value,
  type: 'data-matrix',
  frame: { x, y, width, height },
});

const renderScanner = ({
  onArrayCodeLost,
}: {
  onArrayCodeLost?: (dm: string) => void;
} = {}): ReactTestRenderer => {
  let renderer: ReactTestRenderer | undefined;
  act(() => {
    renderer = TestRenderer.create(
      <QRScan
        scanFunc={jest.fn()}
        arrayScanDispatch
        onArrayCodeLost={onArrayCodeLost}
      />,
    );
  });
  if (!renderer) {
    throw new Error('renderer was not created');
  }
  const definedRenderer = renderer;
  act(() => {
    definedRenderer.root.findByProps({ testID: 'mock-camera' }).props.onLayout({
      nativeEvent: {
        layout: { x: 0, y: 0, width: 360, height: 800 },
      },
    });
  });
  return definedRenderer;
};

const overlayLayer = (renderer: ReactTestRenderer): ReactTestInstance =>
  renderer.root.findByProps({ testID: 'mock-overlay-layer' });

const overlays = (renderer: ReactTestRenderer): Overlay[] =>
  overlayLayer(renderer).props.overlays as Overlay[];

const scan = (codes: ReturnType<typeof code>[]) => {
  const callback = mockScannerCallback;
  if (!callback) {
    throw new Error('scanner callback was not registered');
  }
  act(() => {
    callback(codes, scannerFrame);
  });
};

describe('QRScan overlay lifecycle', () => {
  it('renders Camera with androidPreviewViewType texture-view', () => {
    let renderer: ReactTestRenderer | undefined;
    act(() => {
      renderer = TestRenderer.create(<QRScan scanFunc={jest.fn()} />);
    });
    if (!renderer) {
      throw new Error('renderer was not created');
    }
    expect(
      renderer.root.findByProps({ testID: 'mock-camera' }).props
        .androidPreviewViewType,
    ).toBe('texture-view');
    act(() => renderer.unmount());
  });

  beforeEach(() => {
    jest.useFakeTimers();
    jest.setSystemTime(0);
    jest.clearAllMocks();
    mockScannerCallback = undefined;
    mockAsyncState.scan_camera = true;
    mockAsyncState.array_scan_camera = true;
    mockAsyncState.auto_camera = false;
  });

  afterEach(() => {
    jest.useRealTimers();
  });

  it('uses single-scan path for aggregat_check_print when array_scan_camera is on', () => {
    const scanFunc = jest.fn();
    mockAsyncState.array_scan_camera = true;
    mockAsyncState.auto_camera = false;
    let renderer: ReactTestRenderer | undefined;
    act(() => {
      renderer = TestRenderer.create(
        <QRScan scanFunc={scanFunc} aggregat_check_print />,
      );
    });
    if (!renderer) {
      throw new Error('renderer was not created');
    }
    act(() => {
      renderer.root.findByProps({ testID: 'mock-camera' }).props.onLayout({
        nativeEvent: {
          layout: { x: 0, y: 0, width: 360, height: 800 },
        },
      });
    });
    scan([code('010000000000000021ABC', 150)]);
    expect(mockTouchArrayCodeSessionsFromFrame).not.toHaveBeenCalled();
    expect(scanFunc).toHaveBeenCalled();
    act(() => renderer.unmount());
  });

  it('aggregat_check_print accepts code-128 without camera layout', () => {
    const scanFunc = jest.fn();
    mockAsyncState.array_scan_camera = true;
    mockAsyncState.auto_camera = false;
    let renderer: ReactTestRenderer | undefined;
    act(() => {
      renderer = TestRenderer.create(
        <QRScan scanFunc={scanFunc} aggregat_check_print />,
      );
    });
    if (!renderer) {
      throw new Error('renderer was not created');
    }
    const callback = mockScannerCallback;
    if (!callback) {
      throw new Error('scanner callback was not registered');
    }
    act(() => {
      callback(
        [
          {
            value: '00123456789012345678',
            type: 'code-128',
            frame: { x: 10, y: 10, width: 40, height: 40 },
          },
        ],
        scannerFrame,
      );
    });
    expect(scanFunc).toHaveBeenCalled();
    act(() => renderer.unmount());
  });

  it('retains a missed overlay while another code remains visible', () => {
    const renderer = renderScanner();
    scan([code('a', 150), code('b', 400)]);
    const publishedBeforeMiss = overlays(renderer);

    jest.setSystemTime(100);
    scan([code('b', 400)]);

    expect(overlays(renderer)).toBe(publishedBeforeMiss);
    expect(overlays(renderer).map(item => item.id)).toEqual(['a#0', 'b#1']);
    act(() => renderer.unmount());
  });

  it('removes an overlay only after two misses and 300ms absence', () => {
    const renderer = renderScanner();
    scan([code('a', 150), code('b', 400)]);

    jest.setSystemTime(100);
    scan([code('b', 400)]);
    expect(overlays(renderer).map(item => item.id)).toContain('a#0');

    jest.setSystemTime(299);
    scan([code('b', 400)]);
    expect(overlays(renderer).map(item => item.id)).toContain('a#0');

    jest.setSystemTime(300);
    scan([code('b', 400)]);
    expect(overlays(renderer)).toEqual([
      expect.objectContaining({ id: 'b#1' }),
    ]);
    act(() => renderer.unmount());
  });

  it('reuses the previous id when detection returns before removal', () => {
    const renderer = renderScanner();
    scan([code('a', 150)]);

    jest.setSystemTime(100);
    scan([]);
    jest.setSystemTime(200);
    scan([code('a', 160)]);

    expect(overlays(renderer)).toHaveLength(1);
    expect(overlays(renderer)[0]).toEqual(
      expect.objectContaining({ id: 'a#0' }),
    );
    act(() => renderer.unmount());
  });

  it('keeps an overlay at 599ms and removes it at 600ms without callbacks', () => {
    const renderer = renderScanner();
    scan([code('stale', 150)]);

    act(() => {
      jest.advanceTimersByTime(599);
    });
    expect(overlays(renderer)).toHaveLength(1);

    act(() => {
      jest.advanceTimersByTime(1);
    });
    expect(overlays(renderer)).toHaveLength(0);
    act(() => renderer.unmount());
  });

  it('smooths geometry according to elapsed time', () => {
    const renderer = renderScanner();
    scan([code('moving', 150)]);
    expect(overlays(renderer)[0].x).toBe(49);

    jest.setSystemTime(60);
    scan([code('moving', 166)]);
    expect(overlays(renderer)[0].x).toBe(54);

    jest.setSystemTime(120);
    scan([code('moving', 166)]);
    expect(overlays(renderer)[0].x).toBe(56.5);
    act(() => renderer.unmount());
  });

  it('keeps DataMatrix square while smoothing size changes', () => {
    const renderer = renderScanner();
    scan([code('square', 150, 200, 40, 40)]);

    jest.setSystemTime(60);
    scan([code('square', 150, 200, 80, 80)]);

    expect(overlays(renderer)[0].w).toBe(37.5);
    expect(overlays(renderer)[0].h).toBe(37.5);
    act(() => renderer.unmount());
  });

  it('keeps equal values matched to nearest ids when detection order reverses', () => {
    const renderer = renderScanner();
    scan([code('same', 150), code('same', 400)]);

    jest.setSystemTime(120);
    scan([code('same', 390), code('same', 160)]);

    expect(overlays(renderer)).toEqual(
      expect.arrayContaining([
        expect.objectContaining({ id: 'same#0', x: 55 }),
        expect.objectContaining({ id: 'same#1', x: 199 }),
      ]),
    );
    act(() => renderer.unmount());
  });

  it('relocates beyond 48px with the same id and no ghost overlay', () => {
    const renderer = renderScanner();
    scan([code('relocated', 150)]);

    jest.setSystemTime(60);
    scan([code('relocated', 300)]);

    expect(overlays(renderer)).toEqual([
      expect.objectContaining({ id: 'relocated#0', x: 143 }),
    ]);
    act(() => renderer.unmount());
  });

  it('creates two unique overlays for two physical codes with equal values', () => {
    const renderer = renderScanner();
    scan([code('duplicate', 150)]);

    jest.setSystemTime(100);
    scan([code('duplicate', 150), code('duplicate', 400)]);

    expect(overlays(renderer)).toHaveLength(2);
    expect(new Set(overlays(renderer).map(item => item.id)).size).toBe(2);
    expect(overlays(renderer).map(item => item.x)).toEqual([49, 205]);
    act(() => renderer.unmount());
  });

  it('clears overlays immediately when array mode ends', () => {
    const renderer = renderScanner();
    scan([code('mode', 150)]);
    expect(overlays(renderer)).toHaveLength(1);

    mockAsyncState.array_scan_camera = false;
    act(() => {
      renderer.update(<QRScan scanFunc={jest.fn()} arrayScanDispatch />);
    });
    mockAsyncState.array_scan_camera = true;
    act(() => {
      renderer.update(<QRScan scanFunc={jest.fn()} arrayScanDispatch />);
    });

    expect(overlays(renderer)).toHaveLength(0);
    act(() => renderer.unmount());
  });

  it('clears the lifecycle interval without state updates after unmount', () => {
    const renderer = renderScanner();
    scan([code('unmount', 150)]);
    const consoleError = jest
      .spyOn(console, 'error')
      .mockImplementation(() => undefined);

    act(() => renderer.unmount());
    expect(jest.getTimerCount()).toBe(0);
    act(() => {
      jest.advanceTimersByTime(1000);
    });
    expect(consoleError).not.toHaveBeenCalled();
    consoleError.mockRestore();
  });

  const fillParsedByRawFromFrame = () => {
    mockTouchArrayCodeSessionsFromFrame.mockImplementation(
      (codes, _sessionByDm, _scanFunc, _now, parsedByRaw) => {
        codes.forEach(code => {
          parsedByRaw?.set(String(code.value), { dm: String(code.value) });
        });
      },
    );
  };

  it('hides overlay when getOverlayPresentation returns null', () => {
    fillParsedByRawFromFrame();
    const getOverlayPresentation = jest.fn((dm: string) =>
      dm === 'member-dm'
        ? { color: '#28ad0d', label: 'ст 30' }
        : null,
    );
    let renderer: ReactTestRenderer | undefined;
    act(() => {
      renderer = TestRenderer.create(
        <QRScan
          scanFunc={jest.fn()}
          arrayScanDispatch
          getOverlayPresentation={getOverlayPresentation}
        />,
      );
    });
    if (!renderer) {
      throw new Error('renderer was not created');
    }
    act(() => {
      renderer.root.findByProps({ testID: 'mock-camera' }).props.onLayout({
        nativeEvent: {
          layout: { x: 0, y: 0, width: 360, height: 800 },
        },
      });
    });
    scan([code('member-dm', 150)]);
    expect(overlays(renderer)).toHaveLength(1);
    expect(
      (overlayLayer(renderer).props.overlays as { presentation: { label: string } }[])[0]
        ?.presentation?.label,
    ).toBe('ст 30');
    act(() => renderer.unmount());
  });

  it('hides overlay for non-member code when getOverlayPresentation returns null', () => {
    fillParsedByRawFromFrame();
    const getOverlayPresentation = jest.fn(() => null);
    let renderer: ReactTestRenderer | undefined;
    act(() => {
      renderer = TestRenderer.create(
        <QRScan
          scanFunc={jest.fn()}
          arrayScanDispatch
          getOverlayPresentation={getOverlayPresentation}
        />,
      );
    });
    if (!renderer) {
      throw new Error('renderer was not created');
    }
    act(() => {
      renderer.root.findByProps({ testID: 'mock-camera' }).props.onLayout({
        nativeEvent: {
          layout: { x: 0, y: 0, width: 360, height: 800 },
        },
      });
    });
    scan([code('stranger-dm', 150)]);
    expect(overlays(renderer)).toHaveLength(0);
    expect(getOverlayPresentation).toHaveBeenCalledWith('stranger-dm');
    act(() => renderer.unmount());
  });

  it('hides overlay when skipOverlayWithoutParsedDm and scaningCode has no dm', () => {
    mockTouchArrayCodeSessionsFromFrame.mockImplementation(
      (codes, _sessionByDm, _scanFunc, _now, parsedByRaw) => {
        codes.forEach(code => {
          parsedByRaw?.set(String(code.value), {});
        });
      },
    );
    let renderer: ReactTestRenderer | undefined;
    act(() => {
      renderer = TestRenderer.create(
        <QRScan
          scanFunc={jest.fn()}
          arrayScanDispatch
          skipOverlayWithoutParsedDm
        />,
      );
    });
    if (!renderer) {
      throw new Error('renderer was not created');
    }
    act(() => {
      renderer.root.findByProps({ testID: 'mock-camera' }).props.onLayout({
        nativeEvent: {
          layout: { x: 0, y: 0, width: 360, height: 800 },
        },
      });
    });
    scan([code('unparsed-raw', 150)]);
    expect(overlays(renderer)).toHaveLength(0);
    act(() => renderer.unmount());
  });

  it('purges overlays without losing sessions and keeps session TTL at 5000ms', () => {
    const onArrayCodeLost = jest.fn();
    const renderer = renderScanner({ onArrayCodeLost });
    scan([code('session', 150)]);

    act(() => {
      jest.advanceTimersByTime(600);
    });

    expect(overlays(renderer)).toHaveLength(0);
    expect(onArrayCodeLost).not.toHaveBeenCalled();
    expect(ARRAY_CODE_SESSION_STALE_MS).toBe(5000);
    expect(mockPruneStaleArrayCodeSessions).toHaveBeenLastCalledWith(
      expect.any(Map),
      5000,
      600,
    );
    act(() => renderer.unmount());
  });
});
