import { StyleSheet, Text, View } from 'react-native';
import React, { useCallback, useEffect, useRef, useState } from 'react';
import { ResultComponent } from './ResultComponent';
import apiRequest from '../service/api/api.request';
import async_state from '../service/state/async_state';
import QRScan from './QRScan';
import { GrayInfo } from '../UI/GrayInfo';
import { BroadcastReceiverScaner } from './BroadcastReceiverScaner';
import state from '../service/state/state';
import state_structure_dm from '../service/state/state_structure_dm';
import { mastBlue, tasksGreen } from '../../style/var_style';
import { ResultAggregate } from './ResultAggregate';
import state_aggregation from '../service/state/state_aggregation';
import auto_test_state from '../service/state/auto_test_state';
import { observer } from 'mobx-react-lite';
import PublicCss from '../../style/PublicCss';
import { DmInfoArrayPreviewQueue } from './dmInfoArrayPreview';
import {
  buildAggregateBarcode,
  buildUnitBarcodeFromDmRecord,
} from './dmInfoDetailHelpers';
import { isDmInfoMissing } from './dmInfoOverlayPresentation';

const finalizeStructureAndCrpt = async (dm_id, context) => {
  if (!async_state.check_structure_dm || !dm_id?.all_dm) return;

  const scanDm = dm_id.all_dm;
  const identifyResult = state_structure_dm.identifyCode(scanDm, {
    dbKind: context.dbKind,
    task: context.task,
    fnc1: dm_id.fnc1,
  });

  let crpt = {
    eligible: identifyResult.crptEligible,
    loading: identifyResult.crptEligible,
    status: '',
    error: null,
  };

  state.setParametersStructureDM({
    dm: scanDm,
    flag: true,
    identifyResult,
    crpt,
  });

  if (!identifyResult.crptEligible) return;

  try {
    const status = await apiRequest.crptStatus(dm_id.dm);
    if (state.structureDm.dm !== scanDm) return;
    crpt = {
      eligible: true,
      loading: false,
      status: status || '',
      error: null,
    };
  } catch (e) {
    console.error(e);
    if (state.structureDm.dm !== scanDm) return;
    crpt = {
      eligible: true,
      loading: false,
      status: '',
      error: 'Не удалось получить статус из ЦРПТ',
    };
  }

  state.setParametersStructureDM({
    dm: scanDm,
    flag: true,
    identifyResult,
    crpt,
  });
};

const DMInfo = observer(() => {
  const [modalInfo, setModalInfo] = useState(false);
  const [message, setMessgae] = useState('');
  const [clsBarcodeColor, setClsBarcodeColor] = useState(tasksGreen);

  const [result, setResult] = useState();
  const [dmFlag, setDMFlag] = useState(false);
  const [aggregateFlag, setAggregateFlag] = useState(false);

  const previewQueueRef = useRef(null);
  const fullCardCacheRef = useRef(new Map());
  const [previewVersion, setPreviewVersion] = useState(0);

  useEffect(() => {
    previewQueueRef.current = new DmInfoArrayPreviewQueue({
      fetchDmInfo: dm => apiRequest.dmInfo(dm),
      fetchAggregate: dm => apiRequest.getAggregationID(dm),
      onSessionUpdate: () => setPreviewVersion(v => v + 1),
      accentBlue: mastBlue,
    });
  }, []);

  const cacheFullCard = (dm, payload) => {
    fullCardCacheRef.current.set(dm, payload);
  };

  const loadDmInfoCard = async (
    dm_id,
    { cachedDmInfo, useScanLock = true } = {},
  ) => {
    const classifyContext = { dbKind: 'missing', task: null };

    try {
      setDMFlag(false);
      setAggregateFlag(false);
      if (useScanLock && !state.scan_allowed) {
        return;
      }
      setMessgae(dm_id.dm);
      if (useScanLock) {
        state.setParameters('scan_allowed', false);
      }

      let dm =
        cachedDmInfo !== undefined
          ? cachedDmInfo
          : await apiRequest.dmInfo(dm_id.dm);

      if (state.server_status !== 200) {
        if (useScanLock) {
          state.setParameters('scan_allowed', true);
        }
        return;
      }

      setModalInfo(false);
      const isUnitDmRecord =
        dm !== undefined &&
        dm !== null &&
        !isDmInfoMissing(dm) &&
        dm.dm != null &&
        dm.dm !== '';
      if (isUnitDmRecord) {
        classifyContext.dbKind = 'unit';
        try {
          const built = await buildUnitBarcodeFromDmRecord(dm);
          if (!built) {
            if (useScanLock) {
              state.setParameters('scan_allowed', true);
            }
            return;
          }
          classifyContext.task = built.classifyContext.task;
          setDMFlag(true);
          setResult(built.barcode);
          setModalInfo(true);
          cacheFullCard(dm_id.dm, {
            barcode: built.barcode,
            dmFlag: true,
            aggregateFlag: false,
            classifyContext: {
              dbKind: 'unit',
              task: built.classifyContext.task,
            },
          });
        } catch (e) {
          console.error(e);
        } finally {
          if (useScanLock) {
            state.setParameters('scan_allowed', true);
          }
          await finalizeStructureAndCrpt(dm_id, classifyContext);
        }
      } else {
        try {
          state_aggregation.setParameters('type_aggretion', 'dm_info');
          const aggregatInfo =
            dm?.unit_id != null && dm?.unit_id !== ''
              ? dm
              : await apiRequest.getAggregationID(dm_id.dm);
          const aggregate = await state_aggregation.createListAgrehate(
            dm_id.dm,
            true,
          );
          if (!aggregatInfo) {
            if (useScanLock) {
              state.setParameters('scan_allowed', true);
            }
            console.warn(`КМ "${dm_id.dm}" - отсутствует в базе!`);
            state.visibleMessageServer(
              true,
              `КМ "${dm_id.dm}" - отсутствует в базе!`,
            );
          }
          if (aggregate !== null && aggregate) {
            classifyContext.dbKind = 'aggregate';
            classifyContext.task = state_aggregation.tasks;
            const barcode = buildAggregateBarcode(aggregatInfo, dm_id);
            setResult(barcode);
            setAggregateFlag(true);
            setModalInfo(true);
            cacheFullCard(dm_id.dm, {
              barcode,
              dmFlag: false,
              aggregateFlag: true,
              classifyContext: {
                dbKind: 'aggregate',
                task: state_aggregation.tasks,
              },
            });
            if (useScanLock) {
              state.setParameters('scan_allowed', true);
            }
          } else if (useScanLock) {
            state.setParameters('scan_allowed', true);
          }
        } catch (e) {
          console.error(e);
          if (useScanLock) {
            state.setParameters('scan_allowed', true);
          }
        } finally {
          await finalizeStructureAndCrpt(dm_id, classifyContext);
        }
      }
    } catch (e) {
      console.log('Ошибка при поиске кода', e);
      if (useScanLock) {
        state.setParameters('scan_allowed', true);
      }
    }
  };

  const requestDm = async dm_id => {
    await loadDmInfoCard(dm_id, { useScanLock: true });
  };

  const onArrayPreviewScan = useCallback(dm_id => {
    previewQueueRef.current?.touch(dm_id);
  }, []);

  const onArrayCodeLost = useCallback(dm => {
    previewQueueRef.current?.dropSession(dm);
    fullCardCacheRef.current.delete(dm);
  }, []);

  const getOverlayPresentation = useCallback(
    dm =>
      previewQueueRef.current?.overlayPresentationFor(dm, clsBarcodeColor) ?? {
        color: clsBarcodeColor,
        label: '…',
      },
    [clsBarcodeColor, previewVersion],
  );

  const onArrayCodeTap = useCallback(
    async dm_id => {
      const dm = dm_id?.dm;
      if (!dm) {
        return;
      }
      const fullCached = fullCardCacheRef.current.get(dm);
      if (fullCached) {
        setMessgae(dm);
        setDMFlag(fullCached.dmFlag);
        setAggregateFlag(fullCached.aggregateFlag);
        setResult(fullCached.barcode);
        setModalInfo(true);
        await finalizeStructureAndCrpt(dm_id, fullCached.classifyContext);
        return;
      }
      let cachedDmInfo = previewQueueRef.current?.getCachedDmInfo(dm);
      if (cachedDmInfo === undefined) {
        const status = previewQueueRef.current?.getPreviewStatus(dm);
        if (status === 'pending') {
          cachedDmInfo = await apiRequest.dmInfo(dm);
        } else {
          cachedDmInfo = previewQueueRef.current?.getCachedDmInfo(dm);
        }
      }
      await loadDmInfoCard(dm_id, {
        cachedDmInfo,
        useScanLock: true,
      });
    },
    [loadDmInfoCard],
  );

  useEffect(() => {
    if (auto_test_state.auto_test) {
      auto_test_state.autoTesting(requestDm);
    }
  }, []);

  const useArrayCameraPreview = async_state.array_scan_camera;

  if (!modalInfo) {
    return (
      <View style={PublicCss.styles.containerAgregation}>
        {async_state.scan_camera ? (
          <QRScan
            scanFunc={
              useArrayCameraPreview ? onArrayPreviewScan : requestDm
            }
            color={clsBarcodeColor}
            arrayScanDispatch={useArrayCameraPreview}
            onArrayCodeLost={useArrayCameraPreview ? onArrayCodeLost : undefined}
            onArrayCodeTap={useArrayCameraPreview ? onArrayCodeTap : undefined}
            getOverlayPresentation={
              useArrayCameraPreview ? getOverlayPresentation : undefined
            }
            overlayPresentationRevision={previewVersion}
          >
            <Text style={styles.scanInfo}>
              Отсканируйте код маркировки для получения информации по нему
            </Text>
            <View style={styles.messageContainer}>
              <Text style={styles.messageContainerText}>{message}</Text>
            </View>
          </QRScan>
        ) : (
          <View>
            <BroadcastReceiverScaner scanFunc={requestDm} />
            <GrayInfo text="Отсканируйте код маркировки для получения информации по нему" />
            <View style={styles.messageContainer}>
              <Text style={styles.messageContainerText}>{message}</Text>
            </View>
          </View>
        )}
      </View>
    );
  } else {
    return (
      <View style={styles.ContainerInfo}>
        {modalInfo && dmFlag ? (
          <ResultComponent
            result={result}
            setModalInfo={setModalInfo}
            setDMFlag={setDMFlag}
          />
        ) : modalInfo && aggregateFlag ? (
          <ResultAggregate
            result={result}
            setModalInfo={setModalInfo}
            setAggregateFlag={setAggregateFlag}
          />
        ) : (
          <></>
        )}
        <BroadcastReceiverScaner scanFunc={requestDm} />
      </View>
    );
  }
});

const styles = StyleSheet.create({
  ContainerInfo: {
    flex: 1,
    width: '100%',
    alignItems: 'center',
    justifyContent: 'center',
  },
  messageContainer: {
    width: '100%',
    paddingTop: 25,
  },
  messageContainerText: {
    fontSize: 20,
    color: mastBlue,
    textAlign: 'center',
  },
  scanInfo: {
    zIndex: 1,
    color: 'white',
    backgroundColor: async_state.scan_camera ? '#00000030' : 'none',
    padding: 5,
    borderRadius: 8,
    fontSize: 22,
    marginTop: 25,
  },
});

export { finalizeStructureAndCrpt };
export default DMInfo;
