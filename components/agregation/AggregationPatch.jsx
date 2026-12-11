import { View, Text, StyleSheet, Modal, Pressable } from 'react-native';
import React, {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from 'react';
import { error, mastBlue, tasksGreen } from '../../style/var_style';
import { MyText } from '../UI/MyText';
import state_aggregation from '../service/state/state_aggregation';
import async_state from '../service/state/async_state';
import apiRequest from '../service/api/api.request';
import QRScan from '../scanning/QRScan';
import { BackHandlerComponent } from '../UI/BackHandlerComponent';
import { ProgressBarSeccess } from '../UI/ProgressBarSeccess';
import { observer } from 'mobx-react-lite';
import { ListChecAgrDm } from './ListChecAgrDm';
import { BroadcastReceiverScaner } from '../scanning/BroadcastReceiverScaner';
import audio_state from '../service/state/audio_state';
import state from '../service/state/state';
import { ModeAgregationComponent } from './ModeAgregationComponent';
import checkDm from './check.dm';
import PublicCss from '../../style/PublicCss';
import Modal6080on from '../UI/Modal6080on';
import state_scan_code from '../service/state/state_scan_code';
import dataUtils from '../service/utils/data.utils';
import { BtnStyle } from '../UI/buttons/BtnStyle';
import state_status from '../service/state/state_status';
import IgnoreTasks from './IgnoreTasks';
import { AggregateEditArrayPreviewQueue } from './aggregateEditArrayPreview';
import { resolveDirectChildByNestedCode } from './aggregateNestedRemoval';
import { ModalPrinting } from './ModalPrinting';

const groupWeightSum = group =>
  group.reduce((sum, item) => {
    const w = Number(item.weight);
    if (
      item.weight !== undefined &&
      item.weight !== null &&
      item.weight !== '' &&
      Number.isInteger(w) &&
      w >= 0
    ) {
      return sum + w;
    }
    return sum;
  }, 0);

export const AggregationPatch = observer(({ setAgregationPatch }) => {
  const [discrepancyFinished, setDiscrepancyFinished] = useState(false);
  const [clsMsg, setClsMsg] = useState('');
  const [message, setMessage] = useState('');
  const [valueDM, setValueDM] = useState('');
  const [baseGroup, setBaseGroup] = useState([]);

  const [modalSwiftFlag, setModalSwiftFlag] = useState(false);

  const aggregateEditPreviewRef = useRef(null);
  const checkDMRef = useRef(() => {});
  const preaggrSnapshotRef = useRef(null);
  const [aggregateEditOverlayRev, setAggregateEditOverlayRev] = useState(0);
  const [preaggrPrintPhase, setPreaggrPrintPhase] = useState(false);

  useEffect(() => {
    aggregateEditPreviewRef.current = new AggregateEditArrayPreviewQueue({
      fetchDmInfo: dm => apiRequest.dmInfo(dm),
      fetchAggregate: id => apiRequest.getAggregationID(id),
      onSessionUpdate: () => setAggregateEditOverlayRev(v => v + 1),
      accentBlue: mastBlue,
      modeScanUnit: async_state.mode_scan_unit,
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
    const q = aggregateEditPreviewRef.current;
    if (!q) {
      return;
    }
    q.setModeScanUnit(async_state.mode_scan_unit);
    q.setGetAggr6080(() => async_state.aggr_60_80);
    q.setMatchGroupItem(dm =>
      state_aggregation.aggregationCollection.group.find(
        g => g.dm === dm || g.dm === state_scan_code.checkSsccOr(dm),
      ),
    );
    q.setGetWorkLevel(() => state_aggregation.aggregationCollection.level);
    q.setGetGroup(() => state_aggregation.aggregationCollection.group);
    q.setCheckSsccOr(dm => state_scan_code.checkSsccOr(dm));
    setAggregateEditOverlayRev(v => v + 1);
  }, [
    async_state.mode_scan_unit,
    async_state.aggr_60_80,
    state_aggregation.aggregationCollection.group,
  ]);

  const swiftModeAggr = () => {
    dataUtils.cloneStucture(baseGroup, state_aggregation.saveCollectionGroup);
    state_aggregation.checkResetCollectionGroup();
    if (async_state.mode_scan_unit) {
      async_state.getStoreData('mode_scan_unit', false);
    } else {
      async_state.getStoreData('mode_scan_unit', true);
    }
    setModalSwiftFlag(false);
  };

  const [confirm, setConfirm] = useState(false);
  const [confirmName, setConfirmName] = useState('');

  const closedFinishedModal = () => {
    state_aggregation.resetCountAggr();
    state_aggregation.setParameters('agregationLoading', false);
    setAgregationPatch(false);
    state.setStatusBar(true);
  };

  useLayoutEffect(() => {
    state.setStatusBar(false);
    if (async_state.mode_scan_unit) {
      state_aggregation.aggregationCollection.group.map(code => {
        code.check = false;
        return code;
      });
    }
    dataUtils.cloneStucture(
      state_aggregation.aggregationCollection.group,
      setBaseGroup,
    );
  }, []);

  const finished = () => {
    setDiscrepancyFinished(true);
  };

  const continueAgregation = async () => {
    setDiscrepancyFinished(false);
    setConfirm(false);
  };

  // const writeNameAction = name => {
  //   setConfirm(true);
  //   setConfirmName(name);
  // };

  const removeCodes = async () => {
    try {
      let removeCodes;
      // Если работа с отскаинрованными
      if (!async_state.mode_scan_unit) {
        removeCodes = state_aggregation.aggregationCollection.group.filter(
          code => !code.check,
        );
      } else {
        removeCodes = state_aggregation.aggregationCollection.group.filter(
          code => code.check && !code.new,
        );
      }
      return removeCodes;
    } catch (e) {
      console.error(
        'Ошибка изъятия кода из агрегата в режиме "Изменение агрегата"',
        e,
      );
    }
  };

  const newCodes = async () => {
    try {
      let newCodes;
      // Если работа с отскаинрованными
      if (!async_state.mode_scan_unit) {
        newCodes = state_aggregation.aggregationCollection.group.filter(
          code => code.check,
        );
      } else {
        newCodes = state_aggregation.aggregationCollection.group.filter(
          code => code.new,
        );
      }
      return newCodes;
    } catch (e) {
      console.error(
        'Ошибка добавления кода из агрегата в режиме "Изменение агрегата"',
        e,
      );
    }
  };

  const preaggrGreenCodes = () =>
    state_aggregation.aggregationCollection.group.filter(code =>
      async_state.mode_scan_unit
        ? !(code.check && !code.new)
        : code.check || code.new,
    );

  const restorePreaggrSnapshot = () => {
    const snap = preaggrSnapshotRef.current;
    if (!snap) {
      return;
    }
    state_aggregation.aggregationCollection.group = snap.group.map(g => ({
      ...g,
    }));
    state_aggregation.weight = snap.weight;
    state_aggregation.updateItemAggregationCollection('aggr_gtin', snap.aggr_gtin);
    state_aggregation.aggregationCollection.aggr_dm = snap.aggr_dm;
    state_aggregation.aggregation_counter = snap.aggregation_counter;
    preaggrSnapshotRef.current = null;
  };

  const completePreaggrBuildAfterPrint = async () => {
    const level = state_aggregation.aggregationCollection.level;
    const snap = preaggrSnapshotRef.current;
    const markedForRestore =
      snap?.markedCodes?.map(c => ({
        ...c,
        check: false,
        new: false,
      })) ?? [];

    try {
      if (!state_aggregation.sscc_from_db) {
        await apiRequest.postAggregation(level);
      }
      const parentCode = state_aggregation.aggregationCollection.aggr_dm.replace(
        state.reg_x_tail,
        '',
      );
      const built = await apiRequest.buildAggregate(parentCode, level);
      if (!built) {
        restorePreaggrSnapshot();
        state.visibleMessageServer(
          false,
          'Сборка агрегата не удалась',
          'error',
        );
        return false;
      }
      state_aggregation.updateItemAggregationCollection('aggr_gtin', parentCode);
      const getCountAgg = await apiRequest.checkCountAggr(
        state_aggregation.aggregationCollection.task,
        level,
      );
      if (getCountAgg) {
        state_aggregation.weight = 0;
        const patchRes = await apiRequest.patchAggrCount(
          { verified: getCountAgg.verified + 1 },
          level,
        );
        if (patchRes) {
          state_aggregation.setCompleteSizeAggregation(
            level,
            patchRes.data.data.verified,
          );
        }
      }
      state_aggregation.aggregationCollection.group = markedForRestore;
      state_aggregation.weight = groupWeightSum(markedForRestore);
      state_aggregation.aggregation_counter = 0;
      dataUtils.cloneStucture(markedForRestore, setBaseGroup);
      preaggrSnapshotRef.current = null;
      setPreaggrPrintPhase(false);
      state_aggregation.setModalPrinterFlag(false);
      setDiscrepancyFinished(false);
      return true;
    } catch (e) {
      console.error(
        'Ошибка сборки агрегата из преагрегата в режиме "Изменение агрегата"',
        e,
      );
      restorePreaggrSnapshot();
      setPreaggrPrintPhase(false);
      state_aggregation.setModalPrinterFlag(false);
      return false;
    }
  };

  const cancelPreaggrControl = () => {
    state_aggregation.setModalPrinterFlag(false);
    setPreaggrPrintPhase(false);
    restorePreaggrSnapshot();
  };

  const completePrintingPreaggr = async aggr_id => {
    const print = await state_scan_code.completePrinting(
      aggr_id,
      state_aggregation.aggregationCollection.level,
    );
    if (print?.status === 200) {
      await completePreaggrBuildAfterPrint();
    }
  };

  const completePreaggrFromPreaggr = async () => {
    const marked = preaggrGreenCodes();
    if (!marked?.length) {
      state.visibleMessageServer(
        true,
        'Нет зелёных кодов для сборки из преагрегата',
      );
      return;
    }
    preaggrSnapshotRef.current = {
      group: state_aggregation.aggregationCollection.group.map(g => ({ ...g })),
      weight: state_aggregation.weight,
      aggr_gtin: state_aggregation.aggregationCollection.aggr_gtin,
      aggr_dm: state_aggregation.aggregationCollection.aggr_dm,
      aggregation_counter: state_aggregation.aggregation_counter,
      markedCodes: marked.map(c => ({ ...c })),
    };
    const markedOnly = marked.map(c => ({ ...c }));
    state_aggregation.aggregationCollection.group = markedOnly;
    state_aggregation.weight = groupWeightSum(markedOnly);

    const level = state_aggregation.aggregationCollection.level;
    try {
      const res = await state_aggregation.printCodeAggregation(level);
      if (!res) {
        restorePreaggrSnapshot();
        return;
      }
      const needsControl =
        async_state.control_print_aggregation || async_state.aggr_tipografiya;
      if (needsControl) {
        if (
          async_state.control_print_aggregation &&
          !async_state.aggr_tipografiya
        ) {
          state_aggregation.setModalPrinterFlag(true);
        }
        setPreaggrPrintPhase(true);
        setDiscrepancyFinished(false);
        return;
      }
      await completePreaggrBuildAfterPrint();
    } catch (e) {
      console.error(
        'Ошибка печати при сборке из преагрегата в режиме "Изменение агрегата"',
        e,
      );
      restorePreaggrSnapshot();
    }
  };

  const completeAggrigate = async () => {
    try {
      let value = state_aggregation.aggregationCollection.aggr_gtin;
      if (value?.length === 20 || value?.length === 18) {
        const res = await apiRequest.getAggregationID(value);
        if (res) {
          value = res.unit_id;
        }
      }
      const removeData = await removeCodes();
      const newData = await newCodes();
      const weightReconciliation =
        await state_aggregation.beginCompositionWeightReconciliation(
          newData,
          removeData,
        );

      if (state_aggregation.aggregationCollection.level === 0) {
        if (removeData && removeData.length !== 0) {
          await apiRequest.patchDMGroup(
            removeData,
            state_aggregation.aggregationCollection.task,
            { aggregate: null },
            'drop',
          );
        }
        if (newData && newData.length !== 0) {
          await apiRequest.patchDMGroup(
            newData,
            state_aggregation.aggregationCollection.task,
            { aggregate: value },
          );
        }
      } else {
        if (removeData && removeData.length !== 0) {
          await apiRequest.upDateAggregationIDGroup(removeData, null);
        }
        if (newData && newData.length !== 0) {
          await apiRequest.upDateAggregationIDGroup(newData, value);
        }
      }
      await state_aggregation.finishCompositionWeightReconciliation(
        weightReconciliation,
      );
      if (
        state_aggregation.aggregationCollection.marking_system === 'UT' &&
        state_aggregation.aggregationCollection.aggregated
      ) {
        await apiRequest.updateutrace(value);
      }
      setDiscrepancyFinished(false);
      closedFinishedModal();
      setConfirm(false);
      state_aggregation.filterActiveGroupAggregation();
    } catch (e) {
      console.error(e);
    }
  };

  const AgregateInfo = observer(() => {
    return (
      <>
        <BackHandlerComponent />
        <IgnoreTasks />
        <ProgressBarSeccess
          counter={state_aggregation.aggregation_counter}
          size={state_aggregation.aggregationCollection.size}
        >
          <MyText style={styles.agregateText}>
            Состав{' '}
            {!async_state.mode_scan_unit
              ? state_aggregation.aggregation_counter
              : state_aggregation.aggregationCollection.group.length -
                calcMinusUnit()}{' '}
            из {state_aggregation.aggregationCollection.size}
          </MyText>
        </ProgressBarSeccess>
        <MyText style={{ color: clsMsg }}>
          {message.split('').join('\u200B')}
        </MyText>
        <ListChecAgrDm height={state.hDisplay * 0.5} />
      </>
    );
  });

  const scanSeccess = messages => {
    audio_state.soundSeccess();
    setClsMsg(tasksGreen);
    setMessage(
      messages && messages !== null && messages !== 'null'
        ? messages
        : 'Код не найден в базе данных',
    );
  };

  const scanError = messages => {
    console.log(typeof message, messages);
    audio_state.soundError();
    setClsMsg(error);
    setMessage(
      messages && messages !== null && messages !== 'null'
        ? messages
        : state_status.status_dm.message,
    );
  };

  const calcMinusUnit = () => {
    const unitCollection = state_aggregation.aggregationCollection.group.filter(
      dm => dm.check,
    );
    return unitCollection.length;
  };

  const useArrayCameraEdit =
    async_state.scan_camera &&
    async_state.array_scan_camera &&
    !state_aggregation.modal_printer_flag;

  const onArrayEditScan = useCallback(dm_id => {
    aggregateEditPreviewRef.current?.touch(dm_id);
  }, []);

  const onArrayEditLost = useCallback(dm => {
    aggregateEditPreviewRef.current?.dropSession(dm);
  }, []);

  const getArrayEditOverlay = useCallback(
    dm =>
      aggregateEditPreviewRef.current?.overlayPresentationFor(dm, error) ?? {
        color: error,
        label: '…',
      },
    [aggregateEditOverlayRev],
  );

  const onArrayEditTap = useCallback(
    payload => {
      if (state.modal_60_80) {
        return;
      }
      const dm = payload?.dm;
      if (!dm) {
        return;
      }
      const cachedId = aggregateEditPreviewRef.current?.getCachedDmId(dm);
      const dm_id = cachedId ?? payload;
      checkDMRef.current(dm_id);
    },
    [state.modal_60_80],
  );

  const checkDM = async dm_id => {
    try {
      if (
        state_aggregation.aggregationCollection.aggr_gtin === dm_id.dm ||
        state_aggregation.aggregationCollection.aggr_gtin === `${dm_id.dm}`
      ) {
        return scanError('Отсканирован код текущего агрегата');
      }

      setValueDM(dm_id);

      let dmID = state_aggregation.aggregationCollection.group.find(
        dm =>
          dm.dm === dm_id.dm || dm.dm === state_scan_code.checkSsccOr(dm_id.dm),
      );
      if (!dmID && state_aggregation.aggregationCollection.level > 0) {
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
        if (dmID.new) return scanError(`Код уже был отсканирован ${dm_id.dm}`);
        if (!dmID.check) {
          if (
            calcMinusUnit() >= state_aggregation.aggregationCollection.size &&
            !async_state.mode_scan_unit
          ) {
            return scanError('Текущий агрегат полон, добавить невозможно');
          }
          state_aggregation.editDMGroup(dmID);
          if (!async_state.mode_scan_unit) {
            scanSeccess(`КМ ${dm_id.dm} проверен`);
          } else {
            scanSeccess(`КМ ${dm_id.dm} помечен на изъятие`);
          }
        } else if (dmID.check) {
          return scanError(`Код уже был отсканирован ${dm_id.dm}`);
          // return scanError();
        }
      } else {
        if (
          (state_aggregation.aggregationCollection.group.length -
            calcMinusUnit() >=
            state_aggregation.aggregationCollection.size &&
            async_state.mode_scan_unit) ||
          (calcMinusUnit() >= state_aggregation.aggregationCollection.size &&
            !async_state.mode_scan_unit)
        ) {
          return scanError('Текущий агрегат полон, добавить невозможно');
          // return scanError();
        } else {
          await checkNewDM(dm_id);
        }
      }
    } catch (e) {
      console.error(e);
    }
  };
  checkDMRef.current = checkDM;
  const responsHandler = async dm_id => {
    const aggregationItem = {
      dm: dm_id.dm,
      check: !async_state.mode_scan_unit ? true : false,
      new: true,
      status: dm_id.status,
    };
    const backendWeight = Number(dm_id.weight);
    if (
      dm_id.weight !== undefined &&
      dm_id.weight !== null &&
      dm_id.weight !== '' &&
      Number.isInteger(backendWeight) &&
      backendWeight >= 0
    ) {
      aggregationItem.weight = backendWeight;
    }
    const added = await state_aggregation.addDMGroup(
      aggregationItem,
      dm_id.tail,
    );
    if (added === false) {
      state.setScanAllowed(true);
      return scanError();
    }
    scanSeccess(`КМ ${dm_id.dm} добавлен в агрегат`);
    state.setScanAllowed(true);
    // state.setParameters('modal_60_80', false);
  };

  const checkNewDM = async dm_id => {
    const res = await checkDm.checkResultCodeAggregate(dm_id.dm, true);
    if (!state_status.status_dm.error) {
      await responsHandler({ ...res._dm, tail: dm_id.tail });
    } else {
      scanError(`${res.error}`);
    }
  };

  const cancel6080 = () => {
    closedFinishedModal();
    state.setParameters('modal_60_80', false);
  };

  const moda6080Ok = async () => {
    // state_aggregation.addDMGroup(
    //   { dm: valueDM.dm, check: true, new: true },
    //   valueDM.tail,
    // );
    state.setScanAllowed(true);
    state.setParameters('modal_60_80', false);
  };

  if (preaggrPrintPhase && state_aggregation.modal_printer_flag) {
    return (
      <View style={PublicCss.styles.containerAgregation}>
        <BackHandlerComponent />
        <View style={PublicCss.styles.infoList1}>
          <BtnStyle
            title="Вернуться"
            style={{ width: state.wDisplay * 0.4 }}
            onPress={cancelPreaggrControl}
          />
        </View>
        <ModalPrinting
          lvl={state_aggregation.aggregationCollection.level}
          completePrinting={completePrintingPreaggr}
        />
      </View>
    );
  }

  if (discrepancyFinished && !confirm) {
    return (
      <View style={styles.containerAgregationFinished}>
        <BackHandlerComponent />
        <View style={styles.infoContainer}>
          <MyText style={styles.infoText}>
            <Text style={{ color: tasksGreen }}>Пересобрать</Text> -{' '}
            {async_state.mode_scan_unit
              ? 'добавить новые отсканированные коды и изъять отсканированные из первоначального списка'
              : 'добавить отсканированные коды и автоматически изъять не отсканированные'}
          </MyText>
          {/* <MyText style={styles.infoText}>
            <Text style={{ color: tasksGreen }}>Изъять</Text> -
            неотсканированные марки будут изъяты из текущего агрегата
          </MyText> */}
          {checkDm.checkPreaggr({
            unit_id: state_aggregation.aggregationCollection.aggr_gtin,
          }) && <MyText style={styles.infoText}>
          <Text style={{ color: tasksGreen }}>Из преагрегата</Text> - Пересобирает из текущего преагрегата все зелёные коды в агрегат
        </MyText>}
          <MyText style={styles.infoText}>
            <Text style={{ color: mastBlue }}>Продолжить</Text> - продолжить
            работу с агрегированием
          </MyText>


        </View>
        <View style={PublicCss.styles.btnContainerRow}>
          <BtnStyle
            title="Пересобрать"
            color={tasksGreen}
            style={{ width: state.wDisplay * 0.4 }}
            onPress={completeAggrigate}
          />
          {checkDm.checkPreaggr({
            unit_id: state_aggregation.aggregationCollection.aggr_gtin,
          }) && <BtnStyle
            title="Из преагрегат."
            color={tasksGreen}
            style={{ width: state.wDisplay * 0.4 }}
            onPress={completePreaggrFromPreaggr}
          />}
          <BtnStyle
            title="Продолжить"
            style={{ width: state.wDisplay * 0.4 }}
            onPress={continueAgregation}
          />
          {/* <BtnStyle
            title="Изъять"
            color={tasksGreen}
            style={{ width: state.wDisplay * 0.4 }}
            onPress={() => writeNameAction('ungroup')}
          /> */}
        </View>
      </View>
    );
  } else if (discrepancyFinished && confirm) {
    return (
      <View style={styles.containerAgregationFinished}>
        <BackHandlerComponent />
        {confirmName === 'complete' ? (
          <View style={PublicCss.styles.w100}>
            <View style={styles.infoContainer}>
              <MyText style={styles.infoText}>
                Вы уверены, что хотите
                <Text style={{ color: tasksGreen }}> пересобрать</Text> агрегат?
                {async_state.mode_scan_unit
                  ? ` Изъять отсканированные марки из текущего агрегата и добавить новые отсканированные`
                  : ` Добавить новые отсканированные марки и изъять отсканированные из первоначального списка`}
              </MyText>
            </View>
            <View style={PublicCss.styles.btnContainer_sb}>
              <BtnStyle
                title="Пересобрать"
                color={mastBlue}
                style={{ width: state.wDisplay * 0.4 }}
                onPress={completeAggrigate}
              />

              <BtnStyle
                title="Закрыть"
                color={mastBlue}
                style={{ width: state.wDisplay * 0.4 }}
                onPress={continueAgregation}
              />
            </View>
          </View>
        ) : null}

        {confirmName === 'ungroup' ? (
          <View style={PublicCss.styles.w100}>
            <View style={styles.infoContainer}>
              <MyText style={styles.infoText}>
                Вы уверены, что хотите{' '}
                <Text style={{ color: tasksGreen }}>изъять</Text>
                {async_state.mode_scan_unit
                  ? ` отсканированные коды из текущего агрегата`
                  : ` не отсканированные коды`}
              </MyText>
            </View>
            <View style={styles.buttonContainerSerialization}>
              <View style={PublicCss.styles.btnContainer_sb}>
                <BtnStyle
                  title="Изъять"
                  style={{ width: state.wDisplay * 0.4 }}
                  onPress={null}
                />

                <BtnStyle
                  title="Закрыть"
                  color={tasksGreen}
                  style={{ width: state.wDisplay * 0.4 }}
                  onPress={continueAgregation}
                />
              </View>
            </View>
          </View>
        ) : null}
      </View>
    );
  } else {
    return (
      <View style={PublicCss.styles.containerAgregation}>
        {state.modal_60_80 ? (
          <Modal6080on ok={moda6080Ok} cancel={cancel6080} />
        ) : null}
        <View style={PublicCss.styles.infoList1}>
          <View style={PublicCss.styles.btnContainer_sb}>
            <BtnStyle
              title="Действия"
              color={tasksGreen}
              style={{ width: state.wDisplay * 0.4 }}
              onPress={finished}
              disabled={
                !async_state.mode_scan_unit
                  ? state_aggregation.aggregation_counter === 0
                  : state_aggregation.aggregationCollection.group.length -
                      calcMinusUnit() ===
                    0
              }
            />

            <BtnStyle
              title="Выйти"
              style={{ width: state.wDisplay * 0.4 }}
              onPress={closedFinishedModal}
            />
          </View>
          <ModeAgregationComponent
            swiftModeAggr={() => setModalSwiftFlag(true)}
          />
          <MyText>
            Агрегат {state_aggregation.aggregationCollection.aggr_gtin}
          </MyText>
          <MyText>
            Задание {state_aggregation.aggregationCollection.task}
          </MyText>
        </View>
        {async_state.scan_camera && !state_aggregation.modal_printer_flag ? (
          <>
            {state.loadingPage ? (
              <QRScan
                scanFunc={useArrayCameraEdit ? onArrayEditScan : checkDM}
                color={error}
                arrayScanDispatch={useArrayCameraEdit}
                onArrayCodeLost={
                  useArrayCameraEdit ? onArrayEditLost : undefined
                }
                onArrayCodeTap={useArrayCameraEdit ? onArrayEditTap : undefined}
                getOverlayPresentation={
                  useArrayCameraEdit ? getArrayEditOverlay : undefined
                }
                overlayPresentationRevision={aggregateEditOverlayRev}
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
        <Modal
          transparent={true}
          animationType="slide"
          visible={modalSwiftFlag}
          onRequestClose={() => {}}
        >
          <Pressable
            style={PublicCss.styles.modalThemeContainer}
            onPress={() => setModalSwiftFlag(false)}
          >
            <Pressable style={PublicCss.styles.modalVisibleThemeContainer}>
              <BackHandlerComponent />
              <Text style={[PublicCss.styles.whiteText, { fontSize: 16 }]}>
                Подтвердите действие!
              </Text>
              <Text style={[PublicCss.styles.whiteText, { fontSize: 16 }]}>
                При смене режима работы, все отсканированные коды сбросятся.
                Хотите продолжить и сбросить изменение текущего агрегата?
              </Text>
              <View style={PublicCss.styles.btnContainer_sb}>
                <BtnStyle
                  title="Подтвердить"
                  style={{ width: state.wDisplay * 0.4 }}
                  onPress={swiftModeAggr}
                />

                <BtnStyle
                  title="Отмена"
                  style={{ width: state.wDisplay * 0.4 }}
                  onPress={() => setModalSwiftFlag(false)}
                />
              </View>
            </Pressable>
          </Pressable>
        </Modal>
      </View>
    );
  }
});

const styles = StyleSheet.create({
  containerAgregationFinished: {
    flex: 1,
    width: '100%',
    alignItems: 'center',
    justifyContent: 'space-around',
  },
  infoContainer: {
    gap: 15,
    paddingBottom: 30,
  },

  agregateText: {
    padding: 5,
    borderRadius: 4,
  },
  subContainerBtn: {
    width: '50%',
    display: 'flex',
    gap: 10,
    justifyContent: 'space-between',
    flexDirection: 'column',
  },
  agregationText: {
    backgroundColor: async_state.scan_camera ? '#00000030' : 'none',
  },
  buttonContainerSerialization: {
    flexDirection: 'row',
    width: '100%',
    justifyContent: 'space-between',
  },
  infoText: {
    fontSize: 20,
  },
  containerAgregateInfo: {},
});
