import { Pressable, StyleSheet, View } from 'react-native';
import React, { useEffect, useRef, useState } from 'react';
import {
  Camera,
  Code,
  CodeScannerFrame,
  useCameraDevice,
  useCameraPermission,
  useCodeScanner,
} from 'react-native-vision-camera';
import { ScanBtn } from '../UI/ScanBtn';
import async_state from '../service/state/async_state';
import state from '../service/state/state';
import { observer } from 'mobx-react-lite';
import state_scan_code from '../service/state/state_scan_code';

type LayoutCamDimensions = {
  x?: number;
  y?: number;
  w?: number;
  h?: number;
};

type DetectedCodeOverlay = {
  id: string;
  value: string;
  type: string;
  x: number;
  y: number;
  w: number;
  h: number;
};

type QRScanProps = {
  scanFunc: (payload: unknown) => void;
  color?: string;
  children?: React.ReactNode;
};

/** Снять рамку, если код не попадал в кадр дольше этого интервала */
const OVERLAY_STALE_MS = 700;
const OVERLAY_PRUNE_MS = 200;

type TrackedCodeOverlay = DetectedCodeOverlay & { lastSeenAt: number };

/**
 * Vision Camera 4.7 (CodeScannerPipeline.kt):
 * - onCodeScanned вызывается только если barcodes.isNotEmpty()
 * - frame — размер буфера InputImage (часто 1280×720, альбомный сенсор)
 * - bounding box ML Kit уже в вертикальной системе после rotationDegrees
 * Preview по умолчанию resizeMode "cover": один scale и обрезка по центру.
 */
const codeToOverlayRect = (
  code: Code,
  frame: CodeScannerFrame,
  layout: LayoutCamDimensions,
): Omit<DetectedCodeOverlay, 'id'> | null => {
  if (code.value == null || !code.frame || !layout.w || !layout.h) {
    return null;
  }
  if (!frame.width || !frame.height) {
    return null;
  }

  const bufferIsLandscape = frame.width > frame.height;
  const srcW = bufferIsLandscape ? frame.height : frame.width;
  const srcH = bufferIsLandscape ? frame.width : frame.height;
  const scale = Math.max(layout.w / srcW, layout.h / srcH);
  const offsetX = (srcW * scale - layout.w) / 2;
  const offsetY = (srcH * scale - layout.h) / 2;

  return {
    value: String(code.value),
    type: String(code.type),
    x: code.frame.x * scale - offsetX,
    y: code.frame.y * scale - offsetY,
    w: code.frame.width * scale,
    h: code.frame.height * scale,
  };
};

const publishOverlays = (
  registry: Map<string, TrackedCodeOverlay>,
): DetectedCodeOverlay[] =>
  Array.from(registry.values()).map(({ lastSeenAt: _seen, ...overlay }) => overlay);

const QRScan = observer((props: QRScanProps) => {
  const [history, setHistory] = useState('');
  const [snapActive, setSnapActive] = useState(false);
  const [scanFrame, setScanFrame] = useState<CodeScannerFrame>({
    height: 1,
    width: 1,
  });
  const device = useCameraDevice('back');

  const { hasPermission, requestPermission } = useCameraPermission();
  useEffect(() => {
    requestPermission();
  }, [hasPermission]);

  const [codeCollections, setCodeCollections] = useState<string[]>([]);
  const [detectedOverlays, setDetectedOverlays] = useState<
    DetectedCodeOverlay[]
  >([]);
  const overlayRegistryRef = useRef<Map<string, TrackedCodeOverlay>>(
    new Map(),
  );
  const layoutCamRef = useRef<LayoutCamDimensions>({});

  useEffect(() => {
    setCodeCollections([]);
  }, []);

  useEffect(() => {
    const timer = setInterval(() => {
      const registry = overlayRegistryRef.current;
      if (registry.size === 0) {
        return;
      }
      const now = Date.now();
      let changed = false;
      for (const [key, entry] of registry) {
        if (now - entry.lastSeenAt > OVERLAY_STALE_MS) {
          registry.delete(key);
          changed = true;
        }
      }
      if (changed) {
        setDetectedOverlays(publishOverlays(registry));
      }
    }, OVERLAY_PRUNE_MS);
    return () => clearInterval(timer);
  }, []);

  const [scanBorder, setScanBorder] = useState({
    x: 0,
    y: 0,
    w: 0,
    h: 0,
    visible: false,
  });

  useEffect(() => {
    if (!scanBorder.visible || async_state.array_scan_camera) {
      return;
    }
    const timer = setTimeout(() => {
      setScanBorder(prev => ({ ...prev, visible: false }));
    }, 200);
    return () => clearTimeout(timer);
  }, [scanBorder.visible]);

  const [layoutCamDimesions, setLayoutCamDimesions] =
    useState<LayoutCamDimensions>({});

  layoutCamRef.current = layoutCamDimesions;

  const syncStableArrayOverlays = (
    codes: Code[],
    frame: CodeScannerFrame,
  ) => {
    const now = Date.now();
    const registry = overlayRegistryRef.current;
    const seen = new Set<string>();
    let changed = false;

    codes.forEach((code, index) => {
      const overlay = codeToOverlayRect(code, frame, layoutCamRef.current);
      if (!overlay) {
        return;
      }
      const sameValue = Array.from(registry.entries()).filter(
        ([key, entry]) => entry.value === overlay.value && !seen.has(key),
      );
      const match = sameValue.sort((a, b) => {
        const da = Math.hypot(a[1].x - overlay.x, a[1].y - overlay.y);
        const db = Math.hypot(b[1].x - overlay.x, b[1].y - overlay.y);
        return da - db;
      })[0];

      if (match && Math.hypot(match[1].x - overlay.x, match[1].y - overlay.y) < 48) {
        const [key, entry] = match;
        seen.add(key);
        entry.lastSeenAt = now;
        entry.x = overlay.x;
        entry.y = overlay.y;
        entry.w = overlay.w;
        entry.h = overlay.h;
        entry.type = overlay.type;
        changed = true;
        return;
      }

      const id = `${overlay.value}#${index}`;
      seen.add(id);
      registry.set(id, { ...overlay, id, lastSeenAt: now });
      changed = true;
    });

    if (changed) {
      setDetectedOverlays(publishOverlays(registry));
    }
  };

  const codeScanner = useCodeScanner({
    codeTypes: ['qr', 'ean-13', 'data-matrix', 'code-128'],
    onCodeScanned: (codes: Code[], frame: CodeScannerFrame) => {
      if (!snapActive && !async_state.auto_camera) {
        return;
      }
      setScanFrame(frame);
      try {
        if (async_state.array_scan_camera) {
          syncStableArrayOverlays(codes, frame);
          return;
        }

        if (!codes[0]?.value || !codes[0].frame) {
          return;
        }
        if (String(codes[0].value) === history) {
          return;
        }
        state.setParameters('dm', String(String(codes[0].value)));
        setHistory(String(codes[0].value));
        const dm_id = codes[0].value;
        const layoutW = layoutCamDimesions.w ?? 0;
        const layoutH = layoutCamDimesions.h ?? 0;
        if (String(codes[0].type) === 'data-matrix') {
          setScanBorder({
            x: codes[0].frame.x * (layoutW / scanFrame.height),
            y: codes[0].frame.y * (layoutH / scanFrame.width),
            w: codes[0].frame.width * (layoutW / scanFrame.height),
            h: codes[0].frame.height * (layoutW / scanFrame.height),
            visible: true,
          });
          if (codeCollections.includes(String(dm_id))) {
            return state.writeScanMessage(
              `КМ "${dm_id}" - уже отсканирован!`,
            );
          }
          setCodeCollections([...codeCollections, String(dm_id)]);
          props.scanFunc(state_scan_code.scaningCode(String(dm_id)));
        }
      } catch (e) {
        console.error(e);
      }
    },
  });

  const pressSnap = async () => {
    setSnapActive(true);
  };
  const upSnap = async () => {
    setSnapActive(false);
  };

  const camDimesions = (layout: {
    x: number;
    y: number;
    width: number;
    height: number;
  }) => {
    const { x, y, width, height } = layout;
    setLayoutCamDimesions({
      x: x,
      y: y,
      w: width,
      h: height,
    });
  };

  const isArrayScanMode = async_state.array_scan_camera;

  if (!async_state.scan_camera) {
    return;
  }
  if (device == null) {
    return;
  }

  if (hasPermission) {
    return (
      <View style={styles.camContainer}>
        <>
          <View style={styles.cam}>
            {!isArrayScanMode && scanBorder.visible ? (
              <View
                style={{
                  position: 'absolute',
                  borderWidth: 2,
                  borderStyle: 'solid',
                  borderColor: props.color,
                  zIndex: 999,
                  overflow: 'hidden',
                  left: scanBorder.x - 5,
                  top: scanBorder.y - 5,
                  width: scanBorder.w + 10,
                  height: scanBorder.h + 10,
                }}
              />
            ) : null}

            <Camera
              onLayout={e => camDimesions(e.nativeEvent.layout)}
              style={styles.cam1}
              device={device}
              isActive={state.appActive}
              codeScanner={codeScanner}
            />
          </View>
          <View
            style={styles.childrenContainer}
            pointerEvents={isArrayScanMode ? 'box-none' : 'auto'}
          >
            {props.children}
          </View>
          {isArrayScanMode ? (
            <View style={styles.overlayLayer} pointerEvents="box-none">
              {detectedOverlays.map(overlay => (
                <Pressable
                  key={overlay.id}
                  onPress={() => {
                    console.log({ type: overlay.type, value: overlay.value });
                  }}
                  style={{
                    position: 'absolute',
                    borderWidth: 2,
                    borderStyle: 'solid',
                    borderColor: props.color,
                    left: overlay.x - 5,
                    top: overlay.y - 5,
                    width: overlay.w + 10,
                    height: overlay.h + 10,
                  }}
                />
              ))}
            </View>
          ) : null}
          {async_state.auto_camera === false ? (
            <ScanBtn
              press={snapActive}
              onPressIn={pressSnap}
              onPressOut={upSnap}
            />
          ) : null}
        </>
      </View>
    );
  }
});

const styles = StyleSheet.create({
  cam: {
    position: 'absolute',
    width: state.wDisplay,
    height: state.hDisplay,
  },
  cam1: { width: '100%', flex: 1 },
  modalContainerScanning: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  camContainer: {
    position: 'relative',
    flex: 1,
    width: state.wDisplay,
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  childrenContainer: {
    width: '100%',
    height: '100%',
  },
  overlayLayer: {
    position: 'absolute',
    width: state.wDisplay,
    height: state.hDisplay,
    top: 0,
    left: 0,
    zIndex: 1000,
  },
  rebootCam: {
    fontSize: 16,
    color: 'red',
    position: 'absolute',
    top: 2,
    right: 2,
    zIndex: 888,
    width: 26,
    height: 20,
    opacity: 0.5,
  },
  rebootIcon: {
    width: '100%',
    height: '100%',
  },
});

export default QRScan;
