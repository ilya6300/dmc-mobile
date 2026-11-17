import { View, Text, Button, StyleSheet } from 'react-native';
import React, {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from 'react';
// import {
//   hideNavigationBar,
//   showNavigationBar,
// } from 'react-native-navigation-bar-color';
import state_aggregation from '../service/state/state_aggregation';
import PublicCss from '../../style/PublicCss';
import audio_state from '../service/state/audio_state';
import { error, mastBlue, tasksGreen } from '../../style/var_style';
import { MyText } from '../UI/MyText';
import { BackHandlerComponent } from '../UI/BackHandlerComponent';
import { ListChecAgrDm } from './ListChecAgrDm';
import { observer } from 'mobx-react-lite';
import state from '../service/state/state';
import QRScan from '../scanning/QRScan';
import async_state from '../service/state/async_state';
import { BroadcastReceiverScaner } from '../scanning/BroadcastReceiverScaner';
import { ProgressBarSeccess } from '../UI/ProgressBarSeccess';
import checkDm from './check.dm';
import apiRequest from '../service/api/api.request';
import Modal6080on from '../UI/Modal6080on';
import IgnoreTasks from './IgnoreTasks';
import state_scan_code from '../service/state/state_scan_code';
import { BtnStyle } from '../UI/buttons/BtnStyle';
import state_status from '../service/state/state_status';
import { AggregateEditArrayPreviewQueue } from './aggregateEditArrayPreview';
import { resolveDirectChildByNestedCode } from './aggregateNestedRemoval';

export const AgregationSpeed = observer(({ setAgregationSpeed, agrCode }) => {
  const [dubleAgregate, setDubleAgregate] = useState(agrCode);
  const [duble, setDuble] = useState('');
  const [valueDM, setValueDM] = useState('');
  const [clsMsg, setClsMsg] = useState('');
  const [message, setMessage] = useState('');
  const [messageModal, setMessageModal] = useState('');
  const [flagMessageModal, setFlagMessageModal] = useState(false);
  const [removeFlagModal, setRemoveFlagModal] = useState(false);
  const aggregateSpeedPreviewRef = useRef(null);
  const checkDMRef = useRef(() => {});
  const [aggregateSpeedOverlayRev, setAggregateSpeedOverlayRev] = useState(0);

  useEffect(() => {
    aggregateSpeedPreviewRef.current = new AggregateEditArrayPreviewQueue({
      fetchDmInfo: dm => apiRequest.dmInfo(dm),
      fetchAggregate: id => apiRequest.getAggregationID(id),
      onSessionUpdate: () => setAggregateSpeedOverlayRev(v => v + 1),
      accentBlue: mastBlue,
      modeScanUnit: true,
      speedMode: true,
      matchGroupItem: dm =>
        state_aggregation.aggregationCollection.group.find(
          g => g.dm === dm || g.dm === state_scan_code.checkSsccOr(dm),
        ),
      getAggr6080: () => async_state.aggr_60_80,
      getWorkLevel: () => state_aggregation.aggregationCollection.level,
      getGroup: () => state_aggregation.aggregationCollection.group,
      checkSsccOr: dm => state_scan_code.checkSsccOr(dm),
    });
  }, []);

  useEffect(() => {
    const q = aggregateSpeedPreviewRef.current;
    if (!q) {
      return;
    }
    q.setGetAggr6080(() => async_state.aggr_60_80);
    q.setMatchGroupItem(dm =>
      state_aggregation.aggregationCollection.group.find(
        g => g.dm === dm || g.dm === state_scan_code.checkSsccOr(dm),
      ),
    );
    q.setGetWorkLevel(() => state_aggregation.aggregationCollection.level);
    q.setGetGroup(() => state_aggregation.aggregationCollection.group);
    q.setCheckSsccOr(dm => state_scan_code.checkSsccOr(dm));
    setAggregateSpeedOverlayRev(v => v + 1);
  }, [async_state.aggr_60_80, state_aggregation.aggregationCollection.group]);

  useLayoutEffect(() => {
    state.setStatusBar(false);
  }, []);

  const buildAggregationItem = dm => {
    const item = {
      dm: dm.dm_id ? dm.dm_id : dm.dm,
      check: true,
      new: true,
      status: dm.status,
    };
    const backendWeight = Number(dm.weight);
    if (
      dm.weight !== undefined &&
      dm.weight !== null &&
      dm.weight !== '' &&
      Number.isInteger(backendWeight) &&
      backendWeight >= 0
    ) {
      item.weight = backendWeight;
    }
    return item;
  };

  const addOk = async dm => {
    try {
      const added = await state_aggregation.addDMGroup(
        buildAggregationItem(dm),
        dm.tail,
      );
      if (added === false) {
        return scanError(state_status.status_dm.message);
      }
      scanSeccess(`КМ ${dm.dm} добавлен в агрегат`);
      state.setScanAllowed(true);
      await updateParent(dm.dm_id ? dm.dm_id : dm.dm, agrCode);
      return true;
    } catch (e) {
      console.error(
        'Быстрая агрегация: не удалось добавить код',
        e?.message ?? e,
      );
    }
  };

  const AgregateInfo = observer(() => {
    return (
      <>
        <BackHandlerComponent />
        <IgnoreTasks />
        <ProgressBarSeccess
          counter={state_aggregation.aggregationCollection.group.length}
          size={state_aggregation.aggregationCollection.size}
        >
          <MyText style={styles.agregateText}>
            Состав {state_aggregation.aggregationCollection.group.length} из{' '}
            {state_aggregation.aggregationCollection.size}
          </MyText>
        </ProgressBarSeccess>
        <MyText style={{ color: clsMsg }}>
          {message.split('').join('\u200B')}
        </MyText>
        <ListChecAgrDm height={state.hDisplay * 0.55} />
      </>
    );
  });

  // const calcMinusUnit = () => {
  //   const unitCollection = state_aggregation.aggregationCollection.group.filter(
  //     dm => dm.check,
  //   );
  //   return unitCollection.length;
  // };

  const closedFinishedModal = () => {
    state_aggregation.setParameters('agregationLoading', false);
    state_aggregation.resetCountAggr();
    setAgregationSpeed(false);
    state.setStatusBar(true);
  };

  const updateParent = async (dm_id, _value) => {
    let value = _value;

    if (value?.length === 20 || value?.length === 18) {
      const res = await apiRequest.getAggregationID(value);
      if (res) {
        value = res.unit_id;
      }
    }

    const parentAggr = state_aggregation.aggregationCollection.aggr_gtin;
    const increment = _value !== null;
    const itemWeight = await state_aggregation.resolveItemDeltaWeight(dm_id);
    const weightSnapshot =
      itemWeight !== null
        ? await state_aggregation.captureParentWeightChain(parentAggr)
        : null;

    if (state_aggregation.aggregationCollection.level === 0) {
      await apiRequest.patchDM(
        dm_id,
        { aggregate: value },
        'test',
        state_aggregation.aggregationCollection.task,
      );
    } else {
      await apiRequest.upDateAggregationID(dm_id, {
        parent_id: value,
      });
    }

    if (itemWeight !== null && weightSnapshot?.length) {
      const delta = increment ? itemWeight : -itemWeight;
      await state_aggregation.applyWeightDeltaToChainSnapshot(
        weightSnapshot,
        delta,
      );
    }
  };

  const responsHandler = async () => {
    setFlagMessageModal(false);
    state.setScanAllowed(true);
  };
  const checkNewDM = async dm_id => {
    const res = await checkDm.checkResultCodeAggregate(dm_id.dm, true);
    if (!state_status.status_dm.error) {
      responsHandler();
    } else {
      scanError(state_status.status_dm.message);
    }
    return res;
  };

  const useArrayCameraEdit =
    async_state.scan_camera &&
    async_state.array_scan_camera &&
    !state_aggregation.modal_printer_flag;

  const onArraySpeedScan = useCallback(dm_id => {
    aggregateSpeedPreviewRef.current?.touch(dm_id);
  }, []);

  const onArraySpeedLost = useCallback(dm => {
    aggregateSpeedPreviewRef.current?.dropSession(dm);
  }, []);

  const getArraySpeedOverlay = useCallback(
    dm =>
      aggregateSpeedPreviewRef.current?.overlayPresentationFor(dm, error) ?? {
        color: error,
        label: '…',
      },
    [aggregateSpeedOverlayRev],
  );

  const onArraySpeedTap = useCallback(
    payload => {
      if (state.modal_60_80 || flagMessageModal || removeFlagModal) {
        return;
      }
      const dm = payload?.dm;
      if (!dm) {
        return;
      }
      const cachedId = aggregateSpeedPreviewRef.current?.getCachedDmId(dm);
      const dm_id = cachedId ?? payload;
      checkDMRef.current(dm_id);
    },
    [flagMessageModal, removeFlagModal, state.modal_60_80],
  );

  const checkDM = async _dm_id => {
    let dm_id = _dm_id;
    if (!state.scan_allowed) return;
    state.setScanAllowed(false);
    if (state_aggregation.aggregationCollection.aggr_gtin === dm_id.dm) {
      scanError('Отсканирован код текущего агрегата');
      return state.setScanAllowed(true);
    }
    if (dm_id.dm === dubleAgregate) {
      return state.setScanAllowed(true);
    }

    setDuble(dm_id.dm);
    let dmID = state_aggregation.aggregationCollection.group.find(
      dm =>
        dm.dm === dm_id.dm || dm.dm === state_scan_code.checkSsccOr(dm_id.dm),
    );
    if (
      !dmID &&
      state_aggregation.aggregationCollection.level > 0
    ) {
      const workLevel = state_aggregation.aggregationCollection.level;
      const dmInfoRow = await apiRequest.dmInfo(dm_id.dm);
      const nestedChild = await resolveDirectChildByNestedCode({
        code: dm_id.dm,
        level: workLevel,
        group: state_aggregation.aggregationCollection.group,
        dmInfo: dmInfoRow,
        getAggregationID: id => apiRequest.getAggregationID(id),
        checkSsccOr: code => state_scan_code.checkSsccOr(code),
      });
      if (nestedChild) {
        dmID = nestedChild;
        dm_id = { ...dm_id, dm: nestedChild.dm };
        setValueDM(dm_id);
      }
    }

    if (dmID) {
      if (state_aggregation.aggregationCollection.group.length === 1) {
        return scanError(
          'Нельзя изъять код из агрегата, если это последнее вложение. Оставлять агрегат пустым - запрещено!',
        );
      }
      setValueDM(dm_id);
      if (async_state.check_modal_speed_aggr) {
        setRemoveFlagModal(true);
        setMessageModal(
          `Вы уверены, что хотите изъять код ${dm_id.dm} из агрегата`,
        );
        setFlagMessageModal(true);
      } else {
        removeParentControl(dm_id, null);
      }
    } else {
      setRemoveFlagModal(false);
      if (
        state_aggregation.aggregationCollection.group.length >=
        state_aggregation.aggregationCollection.size
      ) {
        state.setScanAllowed(true);
        return scanError('Текущий агрегат полон, добавить невозможно');
      }

      const res = await checkNewDM(dm_id);
      if (state_status.status_dm.error) return state.setScanAllowed(true);
      const resolvedDm = { ...res._dm, tail: dm_id.tail };
      dm_id = resolvedDm;
      setValueDM(resolvedDm);
      if (async_state.check_modal_speed_aggr) {
        setMessageModal(
          `Вы уверены, что хотите добавить код ${dm_id.dm} в текущий агрегата`,
        );
        setFlagMessageModal(true);
      } else {
        await addOk(dm_id);
      }
    }
  };
  checkDMRef.current = checkDM;

  const cancel6080 = () => {
    closedFinishedModal();
    state.setParameters('modal_60_80', false);
  };

  const removeParentControl = async (dm, value) => {
    try {
      await updateParent(dm.dm, value);
      state_aggregation.removeDMGroup(dm.dm);
      state.setScanAllowed(true);
      setFlagMessageModal(false);
      setRemoveFlagModal(false);
      scanSeccess(`Код ${dm.dm} изъят из агрегата`);
    } catch (e) {
      console.error(
        'Быстрая агрегация: не удалось изъять код из агрегата',
        e?.message ?? e,
      );
    }
  };

  const addParentControl = async () => {
    const added = await state_aggregation.addDMGroup(
      buildAggregationItem(valueDM),
      valueDM.tail,
    );
    if (added === false) {
      return scanError(state_status.status_dm.message);
    }
    scanSeccess(`Код ${valueDM.dm} добавлен в агрегат`);
    await updateParent(valueDM.dm, agrCode);
    state.setScanAllowed(true);
    setFlagMessageModal(false);
  };

  const scanSeccess = messages => {
    audio_state.soundSeccess();
    setClsMsg(tasksGreen);
    setMessage(messages);
    state.setScanAllowed(true);
  };

  const scanError = messages => {
    audio_state.soundError();
    setClsMsg(error);
    setMessage(messages);
    state.setScanAllowed(true);
  };

  const noModalFunc = async () => {
    state.setScanAllowed(true);
    setFlagMessageModal(false);

    setRemoveFlagModal(false);
  };

  const checkDMnextAdd = async dm_id => {
    const res = await checkDm.checkResultCodeAggregate(dm_id.dm);
    if (!state_status.status_dm.error) {
      const resolvedDm = { ...res._dm, tail: dm_id.tail };
      await addOk(resolvedDm);
    } else {
      scanError();
    }
  };

  const moda6080Ok = async () => {
    try {
      await checkDMnextAdd(valueDM);
      state.setParameters('modal_60_80', false);
    } catch (e) {
      console.error('moda6080Ok');
    }
  };

  const ModalCheck = () => {
    return (
      <View style={PublicCss.styles.modalContainerTop}>
        <BackHandlerComponent />
        <MyText style={styles.infoText}>{messageModal}</MyText>
        <View style={PublicCss.styles.btnContainer}>
          <BtnStyle
            title={removeFlagModal ? 'Изъять' : 'Добавить'}
            color={tasksGreen}
            style={{ width: state.wDisplay * 0.4 }}
            onPress={
              removeFlagModal
                ? () => removeParentControl(valueDM, null)
                : addParentControl
            }
          />
          <BtnStyle
            title="Нет"
            style={{ width: state.wDisplay * 0.4 }}
            onPress={noModalFunc}
          />
        </View>
      </View>
    );
  };

  return (
    <View style={PublicCss.styles.containerAgregation}>
      {state.modal_60_80 && state_aggregation.status_scan_dm >= 60 ? (
        <Modal6080on ok={moda6080Ok} cancel={cancel6080} />
      ) : null}
      <View style={PublicCss.styles.infoList1}>
        <BtnStyle
          title="Выйти"
          style={{ width: state.wDisplay * 0.4 }}
          onPress={closedFinishedModal}
        />
        {flagMessageModal || removeFlagModal ? <ModalCheck /> : null}
        <MyText>
          Агрегат {state_aggregation.aggregationCollection.aggr_gtin}
        </MyText>
        <MyText>Задание {state_aggregation.aggregationCollection.task}</MyText>
      </View>
      {async_state.scan_camera && !state_aggregation.modal_printer_flag ? (
        <>
          {state.loadingPage ? (
            <QRScan
              scanFunc={useArrayCameraEdit ? onArraySpeedScan : checkDM}
              color={error}
              arrayScanDispatch={useArrayCameraEdit}
              onArrayCodeLost={useArrayCameraEdit ? onArraySpeedLost : undefined}
              onArrayCodeTap={useArrayCameraEdit ? onArraySpeedTap : undefined}
              getOverlayPresentation={
                useArrayCameraEdit ? getArraySpeedOverlay : undefined
              }
              overlayPresentationRevision={aggregateSpeedOverlayRev}
              forceSingleScan={
                async_state.array_scan_camera && !useArrayCameraEdit
              }
            >
              <AgregateInfo />
            </QRScan>
          ) : null}
        </>
      ) : (
        <>
          {!state_aggregation.modal_printer_flag ? (
            <BroadcastReceiverScaner scanFunc={checkDM} />
          ) : null}
          <AgregateInfo />
        </>
      )}
    </View>
  );
});

const styles = StyleSheet.create({
  agregateText: {
    padding: 5,
    borderRadius: 4,
  },
});
