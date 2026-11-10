import { StyleSheet, View } from 'react-native';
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
import CodeOverlayLayer, {
  type CodeOverlayLayerItem,
} from './CodeOverlayLayer';
import {
  ARRAY_CODE_SESSION_STALE_MS,
  pruneStaleArrayCodeSessions,
  shouldDispatchSingleScanCode,
  touchArrayCodeSessionsFromFrame,
} from './arrayScanSession';
import { codeToOverlayRect, isOverlayRectVisible } from './codeOverlayGeometry';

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

type OverlayPresentation = {
  color: string;
  label?: string;
};

type QRScanProps = {
  scanFunc: (payload: unknown) => void;
  color?: string;
  children?: React.ReactNode;
  /** Массовая отправка scanFunc (только «Информация по коду») */
  arrayScanDispatch?: boolean;
  onArrayCodeLost?: (dm: string) => void;
  onArrayCodeTap?: (payload: unknown) => void;
  getOverlayPresentation?: (
    dm: string,
  ) => OverlayPresentation | null | undefined;
  /** Не рисовать рамку, пока scaningCode не вернул dm (проверка агрегата) */
  skipOverlayWithoutParsedDm?: boolean;
  /** @deprecated используйте getOverlayPresentation */
  getOverlayBorderColor?: (dm: string) => string | undefined;
  /** Увеличивать при смене презентации рамок снаружи */
  overlayPresentationRevision?: number;
  /** Один код как без array_scan_camera (старт сериализации, контроль печати) */
  forceSingleScan?: boolean;
  /** @deprecated используйте forceSingleScan */
  aggregat_check_print?: boolean;
};

const OVERLAY_MATCH_DISTANCE_PX = 48;
const OVERLAY_GEOMETRY_SMOOTHING_MS = 120;
const OVERLAY_MISS_RETENTION_MS = 300;
const OVERLAY_MISS_CONFIRMATIONS = 2;
const OVERLAY_STALE_MS = 600;
const OVERLAY_PRUNE_MS = 100;

type TrackedCodeOverlay = DetectedCodeOverlay & {
  createdOrder: number;
  observedX: number;
  observedY: number;
  observedW: number;
  observedH: number;
  lastSeenAt: number;
  missedCallbacks: number;
};

type MeasuredCodeOverlay = Omit<DetectedCodeOverlay, 'id'> & {
  detectionIndex: number;
};

type OverlayMatch = {
  detection: MeasuredCodeOverlay;
  registryKey: string;
  entry: TrackedCodeOverlay;
  distance: number;
};

const publishOverlays = (
  registry: Map<string, TrackedCodeOverlay>,
): DetectedCodeOverlay[] =>
  Array.from(registry.values()).map(({ id, value, type, x, y, w, h }) => ({
    id,
    value,
    type,
    x,
    y,
    w,
    h,
  }));

const buildSortedOverlayPairs = (
  detections: MeasuredCodeOverlay[],
  entries: Array<[string, TrackedCodeOverlay]>,
): OverlayMatch[] =>
  detections
    .flatMap(detection =>
      entries
        .filter(([, entry]) => entry.value === detection.value)
        .map(([registryKey, entry]) => ({
          detection,
          registryKey,
          entry,
          distance: Math.hypot(
            entry.observedX - detection.x,
            entry.observedY - detection.y,
          ),
        })),
    )
    .sort(
      (a, b) =>
        a.distance - b.distance ||
        a.entry.createdOrder - b.entry.createdOrder ||
        a.detection.detectionIndex - b.detection.detectionIndex,
    );

const QRScan = observer((props: QRScanProps) => {
  const [history, setHistory] = useState('');
  const [snapActive, setSnapActive] = useState(false);
  const snapActiveRef = useRef(false);
  snapActiveRef.current = snapActive;
  const device = useCameraDevice('back');

  const { hasPermission, requestPermission } = useCameraPermission();
  useEffect(() => {
    requestPermission();
  }, [hasPermission, requestPermission]);

  const [codeCollections, setCodeCollections] = useState<string[]>([]);
  const [detectedOverlays, setDetectedOverlays] = useState<
    DetectedCodeOverlay[]
  >([]);
  const overlayRegistryRef = useRef<Map<string, TrackedCodeOverlay>>(new Map());
  const overlayCreatedOrderRef = useRef(0);
  const layoutCamRef = useRef<LayoutCamDimensions>({});
  const arraySessionByDmRef = useRef<
    Map<string, { lastSeenAt: number; parsed: object }>
  >(new Map());
  const parsedByRawRef = useRef<Map<string, object>>(new Map());
  const scanFuncRef = useRef(props.scanFunc);
  scanFuncRef.current = props.scanFunc;
  const arrayScanDispatchRef = useRef(props.arrayScanDispatch);
  arrayScanDispatchRef.current = props.arrayScanDispatch;
  const arrayScanCameraRef = useRef(async_state.array_scan_camera);
  arrayScanCameraRef.current = async_state.array_scan_camera;
  const onArrayCodeLostRef = useRef(props.onArrayCodeLost);
  onArrayCodeLostRef.current = props.onArrayCodeLost;
  const onArrayCodeTapRef = useRef(props.onArrayCodeTap);
  onArrayCodeTapRef.current = props.onArrayCodeTap;
  const forceSingleScanRef = useRef(
    Boolean(props.forceSingleScan || props.aggregat_check_print),
  );
  forceSingleScanRef.current = Boolean(
    props.forceSingleScan || props.aggregat_check_print,
  );
  const aggregatCheckPrintRef = useRef(Boolean(props.aggregat_check_print));
  aggregatCheckPrintRef.current = Boolean(props.aggregat_check_print);
  const isArrayScanMode =
    async_state.array_scan_camera &&
    !props.forceSingleScan &&
    !props.aggregat_check_print;

  useEffect(() => {
    setCodeCollections([]);
  }, []);

  useEffect(() => {
    const timer = setInterval(() => {
      const registry = overlayRegistryRef.current;
      const now = Date.now();
      let changed = false;
      if (registry.size > 0) {
        for (const [key, entry] of registry) {
          if (now - entry.lastSeenAt >= OVERLAY_STALE_MS) {
            registry.delete(key);
            changed = true;
          }
        }
      }
      if (arrayScanDispatchRef.current) {
        const removed = pruneStaleArrayCodeSessions(
          arraySessionByDmRef.current,
          ARRAY_CODE_SESSION_STALE_MS,
          now,
        );
        removed.forEach(dm => onArrayCodeLostRef.current?.(dm));
      }
      if (changed) {
        setDetectedOverlays(publishOverlays(registry));
      }
    }, OVERLAY_PRUNE_MS);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    const registry = overlayRegistryRef.current;
    if (!isArrayScanMode) {
      registry.clear();
      overlayCreatedOrderRef.current = 0;
      setDetectedOverlays([]);
    }

    return () => {
      registry.clear();
      overlayCreatedOrderRef.current = 0;
    };
  }, [isArrayScanMode]);

  const isArrayScanActive = () => {
    if (forceSingleScanRef.current) {
      return false;
    }
    return Boolean(arrayScanCameraRef.current || async_state.array_scan_camera);
  };

  const canProcessCameraFrame = () => {
    if (aggregatCheckPrintRef.current) {
      return true;
    }
    if (snapActiveRef.current || async_state.auto_camera) {
      return true;
    }
    if (forceSingleScanRef.current) {
      return false;
    }
    return isArrayScanActive() && Boolean(arrayScanDispatchRef.current);
  };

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

  const syncStableArrayOverlays = (codes: Code[], frame: CodeScannerFrame) => {
    const now = Date.now();
    const registry = overlayRegistryRef.current;
    const matchedRegistryKeys = new Set<string>();
    const matchedDetectionIndexes = new Set<number>();
    let changed = false;

    for (const [key, entry] of registry) {
      if (now - entry.lastSeenAt >= OVERLAY_STALE_MS) {
        registry.delete(key);
        changed = true;
      }
    }

    const existingKeys = new Set(registry.keys());
    const measuredOverlays = codes.reduce<MeasuredCodeOverlay[]>(
      (result, code, detectionIndex) => {
        const overlay = codeToOverlayRect(code, frame, layoutCamRef.current);
        if (overlay) {
          result.push({ ...overlay, detectionIndex });
        }
        return result;
      },
      [],
    );

    const applyMatch = (match: OverlayMatch, relocate: boolean) => {
      const { detection, registryKey, entry } = match;
      const typeChanged = entry.type !== detection.type;
      const elapsed = Math.max(0, now - entry.lastSeenAt);
      const alpha = Math.min(1, elapsed / OVERLAY_GEOMETRY_SMOOTHING_MS);
      const nextX =
        relocate || typeChanged
          ? detection.x
          : entry.x + (detection.x - entry.x) * alpha;
      const nextY =
        relocate || typeChanged
          ? detection.y
          : entry.y + (detection.y - entry.y) * alpha;
      const nextW =
        relocate || typeChanged
          ? detection.w
          : entry.w + (detection.w - entry.w) * alpha;
      const nextH =
        relocate || typeChanged
          ? detection.h
          : entry.h + (detection.h - entry.h) * alpha;
      const displayChanged =
        entry.x !== nextX ||
        entry.y !== nextY ||
        entry.w !== nextW ||
        entry.h !== nextH;

      entry.x = nextX;
      entry.y = nextY;
      entry.w = nextW;
      entry.h = nextH;
      entry.observedX = detection.x;
      entry.observedY = detection.y;
      entry.observedW = detection.w;
      entry.observedH = detection.h;
      entry.type = detection.type;
      entry.lastSeenAt = now;
      entry.missedCallbacks = 0;
      matchedRegistryKeys.add(registryKey);
      matchedDetectionIndexes.add(detection.detectionIndex);
      if (displayChanged || typeChanged) {
        changed = true;
      }
    };

    const matchPairs = (maximumDistance?: number) => {
      const unmatchedDetections = measuredOverlays.filter(
        detection => !matchedDetectionIndexes.has(detection.detectionIndex),
      );
      const unmatchedEntries = Array.from(registry.entries()).filter(
        ([key]) => !matchedRegistryKeys.has(key),
      );
      const pairs = buildSortedOverlayPairs(
        unmatchedDetections,
        unmatchedEntries,
      );

      for (const pair of pairs) {
        if (
          matchedDetectionIndexes.has(pair.detection.detectionIndex) ||
          matchedRegistryKeys.has(pair.registryKey) ||
          (maximumDistance !== undefined && pair.distance >= maximumDistance)
        ) {
          continue;
        }
        applyMatch(pair, maximumDistance === undefined);
      }
    };

    matchPairs(OVERLAY_MATCH_DISTANCE_PX);
    matchPairs();

    for (const detection of measuredOverlays) {
      if (matchedDetectionIndexes.has(detection.detectionIndex)) {
        continue;
      }
      const createdOrder = overlayCreatedOrderRef.current;
      overlayCreatedOrderRef.current += 1;
      const id = `${detection.value}#${createdOrder}`;
      registry.set(id, {
        id,
        createdOrder,
        value: detection.value,
        type: detection.type,
        x: detection.x,
        y: detection.y,
        w: detection.w,
        h: detection.h,
        observedX: detection.x,
        observedY: detection.y,
        observedW: detection.w,
        observedH: detection.h,
        lastSeenAt: now,
        missedCallbacks: 0,
      });
      matchedRegistryKeys.add(id);
      matchedDetectionIndexes.add(detection.detectionIndex);
      changed = true;
    }

    for (const key of existingKeys) {
      if (matchedRegistryKeys.has(key)) {
        continue;
      }
      const entry = registry.get(key);
      if (!entry) {
        continue;
      }
      entry.missedCallbacks += 1;
      if (
        entry.missedCallbacks >= OVERLAY_MISS_CONFIRMATIONS &&
        now - entry.lastSeenAt >= OVERLAY_MISS_RETENTION_MS
      ) {
        registry.delete(key);
        changed = true;
      }
    }

    if (changed) {
      setDetectedOverlays(publishOverlays(registry));
    }
  };

  const isCodeOnScreen = (code: Code, frame: CodeScannerFrame) => {
    const layout = layoutCamRef.current;
    const rect = codeToOverlayRect(code, frame, layout);
    if (!rect || !layout.w || !layout.h) {
      return false;
    }
    return isOverlayRectVisible(rect, layout);
  };

  const deliverSingleScan = (
    scanned: Code,
    frame: CodeScannerFrame,
    acceptTypes: (code: Code) => boolean,
  ) => {
    if (!scanned?.value || !acceptTypes(scanned)) {
      return;
    }
    if (String(scanned.value) === history) {
      return;
    }
    state.setParameters('dm', String(scanned.value));
    setHistory(String(scanned.value));
    const dm_id = scanned.value;
    if (String(scanned.type) === 'data-matrix' && scanned.frame) {
      const rect = codeToOverlayRect(scanned, frame, layoutCamRef.current);
      if (rect) {
        setScanBorder({
          x: rect.x,
          y: rect.y,
          w: rect.w,
          h: rect.h,
          visible: true,
        });
      }
    }
    if (codeCollections.includes(String(dm_id))) {
      return state.writeScanMessage(`КМ "${dm_id}" - уже отсканирован!`);
    }
    setCodeCollections([...codeCollections, String(dm_id)]);
    props.scanFunc(state_scan_code.scaningCode(String(dm_id)));
  };

  const codeScanner = useCodeScanner({
    codeTypes: ['qr', 'ean-13', 'data-matrix', 'code-128'],
    onCodeScanned: (codes: Code[], frame: CodeScannerFrame) => {
      if (!canProcessCameraFrame()) {
        return;
      }
      const visibleCodes = codes.filter(code => isCodeOnScreen(code, frame));
      try {
        if (isArrayScanActive()) {
          syncStableArrayOverlays(visibleCodes, frame);
          if (arrayScanDispatchRef.current) {
            touchArrayCodeSessionsFromFrame(
              visibleCodes,
              arraySessionByDmRef.current,
              parsed => scanFuncRef.current(parsed),
              Date.now(),
              parsedByRawRef.current,
            );
          }
          return;
        }
        if (aggregatCheckPrintRef.current) {
          const candidate = codes.find(c => shouldDispatchSingleScanCode(c));
          if (candidate) {
            deliverSingleScan(candidate, frame, shouldDispatchSingleScanCode);
          }
          return;
        }
        if (visibleCodes.length === 0) {
          return;
        }

        const scanned = visibleCodes[0];
        if (!scanned?.value || !scanned.frame) {
          return;
        }
        deliverSingleScan(
          scanned,
          frame,
          code => String(code.type) === 'data-matrix',
        );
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

  const buildOverlayItems = (): CodeOverlayLayerItem[] =>
    detectedOverlays
      .map(overlay => {
        const parsed = parsedByRawRef.current.get(overlay.value) as
          | { dm?: string }
          | undefined;
        const dm = parsed?.dm;
        if (props.skipOverlayWithoutParsedDm && !dm) {
          return null;
        }
        let presentation: OverlayPresentation = {
          color: props.color ?? '#28ad0d',
        };
        if (dm && props.getOverlayPresentation) {
          const custom = props.getOverlayPresentation(dm);
          if (custom === null) {
            return null;
          }
          if (custom !== undefined) {
            presentation = custom;
          }
        } else if (dm && props.getOverlayBorderColor) {
          presentation = {
            color: props.getOverlayBorderColor(dm) ?? props.color ?? '#28ad0d',
          };
        }
        return {
          id: overlay.id,
          x: overlay.x,
          y: overlay.y,
          w: overlay.w,
          h: overlay.h,
          presentation,
          payload: parsed ?? parsedByRawRef.current.get(overlay.value),
        };
      })
      .filter((item): item is CodeOverlayLayerItem => item != null);

  void props.overlayPresentationRevision;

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
              androidPreviewViewType="texture-view"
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
              <CodeOverlayLayer
                overlays={buildOverlayItems()}
                fallbackColor={props.color}
                onOverlayPress={payload => {
                  onArrayCodeTapRef.current?.(payload);
                }}
              />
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
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
  },
  cam1: StyleSheet.absoluteFillObject,
  modalContainerScanning: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  camContainer: {
    position: 'relative',
    flex: 1,
    // width: '100%',
    width: state.wDisplay,
    minHeight: 0,
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  childrenContainer: {
    width: '100%',
    height: '100%',
  },
  overlayLayer: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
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
