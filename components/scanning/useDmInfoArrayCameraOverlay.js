import { useCallback, useEffect, useRef, useState } from 'react';
import async_state from '../service/state/async_state';
import apiRequest from '../service/api/api.request';
import { mastBlue, tasksGreen } from '../../style/var_style';
import { DmInfoArrayPreviewQueue } from './dmInfoArrayPreview';

/**
 * Рамки статуса на мультикамере как в «Инфо по коду»: превью в кадре, действие по нажатию.
 * @param {(dm_id: object) => void} onCommitScan
 * @param {string} [defaultColor]
 */
export function useDmInfoArrayCameraOverlay(
  onCommitScan,
  defaultColor = tasksGreen,
) {
  const previewQueueRef = useRef(null);
  const [previewVersion, setPreviewVersion] = useState(0);
  const onCommitScanRef = useRef(onCommitScan);
  onCommitScanRef.current = onCommitScan;

  useEffect(() => {
    previewQueueRef.current = new DmInfoArrayPreviewQueue({
      fetchDmInfo: dm => apiRequest.dmInfo(dm),
      fetchAggregate: dm => apiRequest.getAggregationID(dm),
      onSessionUpdate: () => setPreviewVersion(v => v + 1),
      accentBlue: mastBlue,
    });
  }, []);

  const useArrayCamera = async_state.array_scan_camera;

  const onArrayPreviewScan = useCallback(dm_id => {
    previewQueueRef.current?.touch(dm_id);
  }, []);

  const onArrayCodeLost = useCallback(dm => {
    previewQueueRef.current?.dropSession(dm);
  }, []);

  const getOverlayPresentation = useCallback(
    dm =>
      previewQueueRef.current?.overlayPresentationFor(dm, defaultColor) ?? {
        color: defaultColor,
        label: '…',
      },
    [defaultColor, previewVersion],
  );

  const onArrayCodeTap = useCallback(dm_id => {
    onCommitScanRef.current?.(dm_id);
  }, []);

  const scanFunc = useArrayCamera ? onArrayPreviewScan : onCommitScan;

  const arrayOverlayProps = useArrayCamera
    ? {
        arrayScanDispatch: true,
        onArrayCodeLost,
        onArrayCodeTap,
        getOverlayPresentation,
        overlayPresentationRevision: previewVersion,
      }
    : {};

  return { scanFunc, arrayOverlayProps, useArrayCamera };
}
