import React, { useCallback, useLayoutEffect, useRef, useState } from 'react';
import {
  View,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  Modal,
  Text,
} from 'react-native';
import { observer } from 'mobx-react-lite';
import QRScan from '../scanning/QRScan';
import { BroadcastReceiverScaner } from '../scanning/BroadcastReceiverScaner';
import { GrayInfo } from '../UI/GrayInfo';
import async_state from '../service/state/async_state';
import apiRequest from '../service/api/api.request';
import state from '../service/state/state';
import PublicCss from '../../style/PublicCss';
import { BtnStyle } from '../UI/buttons/BtnStyle';
import { MyText } from '../UI/MyText';
import {
  blackBack,
  error,
  greenSelect,
  my_lite_grey,
  tasksGreen,
  whiteBack,
} from '../../style/var_style';
import checkDm from '../agregation/check.dm';
import state_status from '../service/state/state_status';
import audio_state from '../service/state/audio_state';
import { BackHandlerComponent } from '../UI/BackHandlerComponent';
import { useDmInfoArrayCameraOverlay } from '../scanning/useDmInfoArrayCameraOverlay';
import {
  aggregateCodeLabel,
  countItemsWithCode,
  findItemIndexByScan,
  formatItemCodeShort,
  getReasonLabel,
  rejectBuildContentCodes,
  rejectTabTitle,
  isRejectItemProblem,
} from './rejectProcessing.utils';
import ModalUI_noAbs_v1 from '../UI/modal/ModalUI_noAbs_v1';
import state_aggregation from '../service/state/state_aggregation';
import state_scan_code from '../service/state/state_scan_code';
import { ModalPrinting } from '../agregation/ModalPrinting';
import { BtnTimer } from '../UI/buttons/BtnTimer';
import { ModeAggregatePrinter } from '../agregation/ModeAggregatePrinter';

const itemRowBase = {
  borderWidth: 1,
  marginBottom: 2,
  paddingTop: 5,
  paddingBottom: 5,
  paddingLeft: 4,
  paddingRight: 4,
  borderRadius: 3,
  flexDirection: 'row',
  alignItems: 'center',
  justifyContent: 'space-between',
};

export const RejectProcessing = observer(() => {
  const [rejects, setRejects] = useState([]);
  const [activeTab, setActiveTab] = useState(0);
  const [loading, setLoading] = useState(false);
  const [detailItem, setDetailItem] = useState(null);
  const [detailItemIndex, setDetailItemIndex] = useState(null);
  const [replaceModalOpen, setReplaceModalOpen] = useState(false);
  const [replaceScanMessage, setReplaceScanMessage] = useState('');
  const [replaceScanMsgColor, setReplaceScanMsgColor] = useState(tasksGreen);
  const [headerDetailsOpen, setHeaderDetailsOpen] = useState(false);
  const [assemblePhase, setAssemblePhase] = useState(null);
  const [assembleBusy, setAssembleBusy] = useState(false);

  const aggregationSnapshotRef = useRef(null);
  const controlFlagsRef = useRef(null);
  const assembleRejectIdRef = useRef(null);
  const assembleLevelRef = useRef(0);
  const replaceContextSnapshotRef = useRef(null);

  const saveAggregationSnapshot = () => {
    aggregationSnapshotRef.current = {
      type_aggretion: state_aggregation.type_aggretion,
      aggregationCollection: JSON.parse(
        JSON.stringify(state_aggregation.aggregationCollection),
      ),
      structure_list_aggregation: JSON.parse(
        JSON.stringify(state_aggregation.structure_list_aggregation ?? []),
      ),
      sscc_from_db: state_aggregation.sscc_from_db,
    };
  };

  const restoreContextSnapshot = snapRef => {
    const snap = snapRef.current;
    if (!snap) {
      return;
    }
    state_aggregation.setTypeAggregation(snap.type_aggretion);
    state_aggregation.aggregationCollection = {
      ...state_aggregation.aggregationCollection,
      ...snap.aggregationCollection,
    };
    state_aggregation.structure_list_aggregation =
      snap.structure_list_aggregation;
    state_aggregation.sscc_from_db = snap.sscc_from_db;
    state_aggregation.setModalPrinterFlag(false);
    snapRef.current = null;
  };

  const restoreAggregationSnapshot = () => {
    restoreContextSnapshot(aggregationSnapshotRef);
  };

  const restoreReplaceContext = () => {
    restoreContextSnapshot(replaceContextSnapshotRef);
  };

  const saveControlFlags = () => {
    controlFlagsRef.current = {
      control_print_aggregation: async_state.control_print_aggregation,
      control_print_sets: async_state.control_print_sets,
    };
  };

  const restoreControlFlags = async () => {
    const saved = controlFlagsRef.current;
    if (!saved) {
      return;
    }
    if (!saved.control_print_aggregation) {
      await async_state.getStoreData('control_print_aggregation', false);
    }
    if (!saved.control_print_sets) {
      await async_state.getStoreData('control_print_sets', false);
    }
    controlFlagsRef.current = null;
  };

  const enableControlPrintForReject = async () => {
    saveControlFlags();
    if (!async_state.control_print_aggregation) {
      await async_state.getStoreData('control_print_aggregation', true);
    }
    if (!async_state.control_print_sets) {
      await async_state.getStoreData('control_print_sets', true);
    }
  };

  const finishAssembleCleanup = async () => {
    await restoreControlFlags();
    restoreAggregationSnapshot();
    setAssemblePhase(null);
    assembleRejectIdRef.current = null;
    setAssembleBusy(false);
  };

  const removeRejectFromList = eventId => {
    setRejects(prev => {
      const next = prev.filter(r => r.id !== eventId);
      setActiveTab(tab =>
        tab >= next.length ? Math.max(0, next.length - 1) : tab,
      );
      return next;
    });
  };

  const afterRejectEventHandled = async eventId => {
    const deleted = await apiRequest.deleteAggregateReject(eventId);
    if (deleted) {
      removeRejectFromList(eventId);
    } else {
      console.warn(
        `Обработка брака: не удалось удалить событие, eventId=${eventId}`,
      );
    }
    await finishAssembleCleanup();
  };

  const prepareRejectBuild = async reject => {
    const contentCodes = rejectBuildContentCodes(reject.items);
    if (!contentCodes.length) {
      state.visibleMessageServer(
        true,
        'Нет кодов вложений для сборки агрегата',
      );
      return false;
    }
    saveAggregationSnapshot();
    const level = Number(reject.level);
    assembleLevelRef.current = level;
    assembleRejectIdRef.current = reject.id;
    state_aggregation.setTypeAggregation('new');
    await state_aggregation.setTaskID(reject.taskid, level);
    const info = await state_aggregation.getInfoThisAggregate(reject.taskid);
    if (info == null) {
      state.visibleMessageServer(
        true,
        'Не удалось загрузить задание для сборки',
      );
      aggregationSnapshotRef.current = null;
      assembleRejectIdRef.current = null;
      return false;
    }
    state_aggregation.sscc_from_db = false;
    state_aggregation.aggregationCollection.group = contentCodes;
    state_aggregation.weight = 0;
    return true;
  };

  const completeRejectBuild = async () => {
    const level = assembleLevelRef.current;
    const eventId = assembleRejectIdRef.current;
    console.log(
      `Обработка брака: завершение сборки агрегата, eventId=${eventId}`,
    );
    const ok = await state_aggregation.nextAggregation(level);
    if (ok && eventId != null) {
      console.log(
        `Обработка брака: сборка агрегата успешна, eventId=${eventId}`,
      );
      await afterRejectEventHandled(eventId);
      return true;
    }
    console.warn(`Обработка брака: сборка не завершена, eventId=${eventId}`);
    await finishAssembleCleanup();
    return false;
  };

  const cancelAssembleAsk = () => {
    setAssemblePhase(null);
    setAssembleBusy(false);
  };

  const cancelControlWindow = async () => {
    state_aggregation.setModalPrinterFlag(false);
    await finishAssembleCleanup();
  };

  const onCollectPress = () => {
    if (!activeReject || assembleBusy || loading) {
      return;
    }
    const contentCodes = rejectBuildContentCodes(activeReject.items);
    if (!contentCodes.length) {
      state.visibleMessageServer(
        true,
        'Нет кодов вложений для сборки агрегата',
      );
      return;
    }
    setAssemblePhase('ask');
  };

  const onCollectPrint = async () => {
    if (!activeReject) {
      return;
    }
    console.log(
      `Обработка брака: сборка с печатью, eventId=${activeReject.id}, taskid=${activeReject.taskid}, level=${activeReject.level}`,
    );
    setAssembleBusy(true);
    try {
      const ready = await prepareRejectBuild(activeReject);
      if (!ready) {
        setAssemblePhase(null);
        setAssembleBusy(false);
        return;
      }
      await enableControlPrintForReject();
      const level = assembleLevelRef.current;
      const res = await state_aggregation.printCodeAggregation(level);
      if (state_aggregation.modal_printer_flag) {
        setAssemblePhase('print');
      } else if (res && !async_state.control_print_aggregation) {
        await completeRejectBuild();
      } else {
        await finishAssembleCleanup();
        setAssemblePhase(null);
      }
    } catch (e) {
      console.error(
        `Обработка брака: ошибка сборки с печатью, eventId=${activeReject?.id}, taskid=${activeReject?.taskid}`,
        e?.message ?? e,
      );
      await finishAssembleCleanup();
      setAssemblePhase(null);
    }
  };

  const onCollectWithoutPrint = async () => {
    if (!activeReject) {
      return;
    }
    console.log(
      `Обработка брака: сборка без печати, eventId=${activeReject.id}, taskid=${activeReject.taskid}, level=${activeReject.level}`,
    );
    setAssembleBusy(true);
    try {
      const ready = await prepareRejectBuild(activeReject);
      if (!ready) {
        setAssemblePhase(null);
        setAssembleBusy(false);
        return;
      }
      state_aggregation.setModalPrinterFlag(true);
      setAssemblePhase('existing');
    } catch (e) {
      console.error(
        `Обработка брака: ошибка сборки без печати, eventId=${activeReject?.id}, taskid=${activeReject?.taskid}`,
        e?.message ?? e,
      );
      await finishAssembleCleanup();
      setAssemblePhase(null);
    }
  };

  const completePrintingFromReject = async aggr_id => {
    const print = await state_scan_code.completePrinting(
      aggr_id,
      assembleLevelRef.current,
    );
    if (print?.status === 200) {
      state_aggregation.setModalPrinterFlag(false);
      await completeRejectBuild();
    }
  };

  const completeExistingAggregateFromReject = async aggr_id => {
    if (!aggr_id?.dm) {
      return;
    }
    const tail = aggr_id.tail && aggr_id.tail !== 'null' ? aggr_id.tail : '';
    state_aggregation.aggregationCollection.aggr_dm =
      `${aggr_id.dm}${tail}`.replace(/null$/, '');
    state_aggregation.setModalPrinterFlag(false);
    await completeRejectBuild();
  };

  const onDeleteGroup = async () => {
    if (!activeReject?.id || loading || assembleBusy) {
      return;
    }
    const eventId = activeReject.id;
    setLoading(true);
    try {
      const deleted = await apiRequest.deleteAggregateReject(eventId);
      if (deleted) {
        removeRejectFromList(eventId);
      } else {
        console.warn(
          `Обработка брака: не удалось удалить группу, eventId=${eventId}`,
        );
      }
    } finally {
      setLoading(false);
    }
  };

  useLayoutEffect(() => {
    state.setScanAllowed(true);
    return () => {
      restoreAggregationSnapshot();
      void restoreControlFlags();
      setRejects([]);
      setActiveTab(0);
      setDetailItem(null);
      setDetailItemIndex(null);
      setReplaceModalOpen(false);
      restoreReplaceContext();
      setHeaderDetailsOpen(false);
      setAssemblePhase(null);
      state.setScanAllowed(true);
    };
  }, []);

  const activeReject = rejects[activeTab] ?? null;
  const textColor = !async_state.black_theme ? blackBack : whiteBack;

  const hasRejectAggregationContext = reject =>
    reject != null &&
    state_aggregation.type_aggretion === 'new' &&
    state_aggregation.aggregationCollection.task === reject.taskid &&
    Number(state_aggregation.aggregationCollection.level) ===
      Number(reject.level);

  const ensureRejectCheckContext = async reject => {
    if (assemblePhase || assembleRejectIdRef.current != null) {
      return true;
    }
    if (hasRejectAggregationContext(reject)) {
      return true;
    }
    if (!reject) {
      return false;
    }
    replaceContextSnapshotRef.current = {
      type_aggretion: state_aggregation.type_aggretion,
      aggregationCollection: JSON.parse(
        JSON.stringify(state_aggregation.aggregationCollection),
      ),
      structure_list_aggregation: JSON.parse(
        JSON.stringify(state_aggregation.structure_list_aggregation ?? []),
      ),
      sscc_from_db: state_aggregation.sscc_from_db,
    };
    state_aggregation.setTypeAggregation('new');
    await state_aggregation.setTaskID(reject.taskid, Number(reject.level));
    const info = await state_aggregation.getInfoThisAggregate(reject.taskid);
    if (info == null) {
      replaceContextSnapshotRef.current = null;
      state.visibleMessageServer(
        true,
        'Не удалось загрузить задание для проверки',
      );
      return false;
    }
    return true;
  };

  const updateRejectItemAt = (tabIndex, itemIndex, patch) => {
    setRejects(prev =>
      prev.map((rej, ri) => {
        if (ri !== tabIndex) {
          return rej;
        }
        return {
          ...rej,
          items: rej.items.map((it, ii) =>
            ii === itemIndex ? { ...it, ...patch } : it,
          ),
        };
      }),
    );
  };

  const appendRejectItem = (tabIndex, code, dmInfo) => {
    const liveParent = dmInfo?.parent_id ?? dmInfo?.aggregate ?? null;
    setRejects(prev =>
      prev.map((rej, ri) => {
        if (ri !== tabIndex) {
          return rej;
        }
        const position = rej.items?.length ?? 0;
        return {
          ...rej,
          items: [
            ...(rej.items ?? []),
            {
              position,
              code,
              check: true,
              live_status: dmInfo?.status ?? null,
              live_parent_id: liveParent,
              status: dmInfo?.status ?? null,
              parent_id: liveParent,
            },
          ],
        };
      }),
    );
  };

  const openDetail = (item, index) => {
    setDetailItem(item);
    setDetailItemIndex(index);
    state.setScanAllowed(false);
  };

  const closeDetail = () => {
    setDetailItem(null);
    setDetailItemIndex(null);
    if (!replaceModalOpen) {
      state.setScanAllowed(true);
    }
  };

  const removeItemFromReject = () => {
    if (detailItemIndex == null) {
      return;
    }
    setRejects(prev =>
      prev.map((rej, ri) => {
        if (ri !== activeTab) {
          return rej;
        }
        return {
          ...rej,
          items: rej.items.filter((_, ii) => ii !== detailItemIndex),
        };
      }),
    );
    closeDetail();
  };

  const clearReplaceScanMessage = () => {
    setReplaceScanMessage('');
    setReplaceScanMsgColor(tasksGreen);
  };

  const replaceScanError = (overrideMessage = null) => {
    audio_state.soundError();
    setReplaceScanMsgColor(error);
    setReplaceScanMessage(
      overrideMessage ??
        state_status.status_dm.message ??
        'Ошибка сканирования',
    );
    state.setScanAllowed(true);
  };

  const onReplacePress = async () => {
    if (!activeReject || detailItemIndex == null) {
      return;
    }
    const ready = await ensureRejectCheckContext(activeReject);
    if (!ready) {
      return;
    }
    clearReplaceScanMessage();
    setReplaceModalOpen(true);
    state.setScanAllowed(true);
  };

  const cancelReplace = () => {
    setReplaceModalOpen(false);
    clearReplaceScanMessage();
    restoreReplaceContext();
    state.setScanAllowed(false);
  };

  const finishReplaceSuccess = (scannedCode, dmInfo) => {
    const liveParent = dmInfo?.parent_id ?? dmInfo?.aggregate ?? null;
    updateRejectItemAt(activeTab, detailItemIndex, {
      code: scannedCode,
      check: true,
      live_status: dmInfo?.status ?? null,
      live_parent_id: liveParent,
    });
    setReplaceModalOpen(false);
    restoreReplaceContext();
    setDetailItem(null);
    setDetailItemIndex(null);
    state.setScanAllowed(true);
  };

  const replaceModalOpenRef = useRef(replaceModalOpen);
  replaceModalOpenRef.current = replaceModalOpen;

  const onReplaceScan = async parsed => {
    if (!parsed?.dm || !replaceModalOpenRef.current) {
      return;
    }
    if (!state.scan_allowed) {
      return;
    }
    state.setScanAllowed(false);
    state_status.setParametersStatusCode(false);
    try {
      const ready = await ensureRejectCheckContext(activeReject);
      if (!ready) {
        state.setScanAllowed(true);
        return;
      }
      await checkDm.checkResultCodeAggregate(parsed.dm);
      if (state_status.status_dm.error) {
        replaceScanError();
        return;
      }
      const dmInfo = checkDm.result?._dm;
      const tail = parsed.tail && parsed.tail !== 'null' ? parsed.tail : '';
      const scannedCode = `${parsed.dm}${tail}`.replace(/null$/, '');
      finishReplaceSuccess(scannedCode, dmInfo);
    } catch (e) {
      console.error(
        `Обработка брака: ошибка замены кода, eventId=${activeReject?.id}`,
        e?.message ?? e,
      );
      replaceScanError('Не удалось проверить код');
    }
  };

  const onReplaceScanRef = useRef(onReplaceScan);
  onReplaceScanRef.current = onReplaceScan;
  const stableOnReplaceScan = useCallback(async parsed => {
    await onReplaceScanRef.current(parsed);
  }, []);

  const loadRejects = async code => {
    if (loading) {
      return;
    }
    setLoading(true);
    try {
      const data = await apiRequest.getAggregateRejects(code);
      if (!data?.length) {
        if (state.server_status === 200) {
          state.visibleMessageServer(true, 'Отказы не найдены');
        }
        return;
      }
      const enriched = await Promise.all(
        data.map(async row => {
          let levelSize = null;
          const task = await apiRequest.getTask(row.taskid);
          if (task?.dimensions) {
            levelSize = task.dimensions[String(row.level)]?.size ?? null;
          }
          return {
            ...row,
            levelSize,
            items: (row.items ?? []).map(it => ({ ...it, check: false })),
          };
        }),
      );
      setRejects(enriched);
      setActiveTab(0);
    } finally {
      setLoading(false);
    }
  };

  const markItemChecked = (tabIndex, itemIndex) => {
    setRejects(prev =>
      prev.map((rej, ri) => {
        if (ri !== tabIndex) {
          return rej;
        }
        return {
          ...rej,
          items: rej.items.map((it, ii) =>
            ii === itemIndex ? { ...it, check: true } : it,
          ),
        };
      }),
    );
  };

  const onScan = async parsed => {
    if (
      !parsed?.dm ||
      loading ||
      assemblePhase ||
      replaceModalOpen ||
      detailItem != null ||
      !state.scan_allowed
    ) {
      return;
    }
    if (rejects.length === 0) {
      await loadRejects(parsed.dm);
      return;
    }
    const items = activeReject?.items ?? [];
    const idx = findItemIndexByScan(items, parsed.dm, parsed.all_dm);
    if (idx < 0) {
      const levelSize = activeReject?.levelSize;
      const isCompositionFull =
        levelSize != null && items.length >= Number(levelSize);
      const canAddExtra = levelSize != null && items.length < Number(levelSize);
      if (isCompositionFull) {
        state.visibleMessageServer(true, 'Состав агрегата укомплектован');
        return;
      }
      if (!canAddExtra) {
        state.visibleMessageServer(true, 'Отсканирован не верный код');
        return;
      }
      state.setScanAllowed(false);
      state_status.setParametersStatusCode(false);
      try {
        const ready = await ensureRejectCheckContext(activeReject);
        if (!ready) {
          state.setScanAllowed(true);
          return;
        }
        await checkDm.checkResultCodeAggregate(parsed.dm);
        if (state_status.status_dm.error) {
          audio_state.soundError();
          state.visibleMessageServer(
            true,
            state_status.status_dm.message ?? 'Код не прошёл проверку',
          );
          state.setScanAllowed(true);
          return;
        }
        const dmInfo = checkDm.result?._dm;
        const tail = parsed.tail && parsed.tail !== 'null' ? parsed.tail : '';
        const scannedCode = `${parsed.dm}${tail}`.replace(/null$/, '');
        appendRejectItem(activeTab, scannedCode, dmInfo);
        audio_state.soundSeccess();
        restoreReplaceContext();
      } catch (e) {
        console.error(
          `Обработка брака: ошибка добавления кода в состав, eventId=${activeReject?.id}, taskid=${activeReject?.taskid}`,
          e?.message ?? e,
        );
        audio_state.soundError();
        state.visibleMessageServer(true, 'Не удалось проверить код');
      } finally {
        state.setScanAllowed(true);
      }
      return;
    }
    if (items[idx].check) {
      state.visibleMessageServer(true, 'Код уже отмечен');
      return;
    }
    markItemChecked(activeTab, idx);
  };

  const { scanFunc: rejectScanFunc, arrayOverlayProps: rejectArrayOverlay } =
    useDmInfoArrayCameraOverlay(onScan, tasksGreen);

  const resetSession = () => {
    setRejects([]);
    setActiveTab(0);
    setDetailItem(null);
    setDetailItemIndex(null);
    setReplaceModalOpen(false);
    restoreReplaceContext();
    setHeaderDetailsOpen(false);
    state.setScanAllowed(true);
  };

  const HeaderBlock = () => {
    if (!activeReject) {
      return null;
    }
    const createdLabel = activeReject.created_at
      ? new Date(activeReject.created_at).toLocaleString('ru-RU')
      : '—';
    const items = activeReject.items ?? [];
    const compositionWithCode = countItemsWithCode(items);
    const compositionTotal =
      activeReject.levelSize != null ? activeReject.levelSize : '—';
    const aggregateFull = aggregateCodeLabel(activeReject);

    return (
      <View style={[styles.headerCard, { borderColor: textColor }]}>
        <MyText style={styles.headerReasonTitle}>
          {getReasonLabel(activeReject.reason)}
        </MyText>
        <MyText>
          Состав {compositionWithCode} из {compositionTotal}
        </MyText>
        <Text style={[styles.headerDetailValue, { color: textColor }]}>
          Агрегат: {aggregateFull}
        </Text>
        <View style={styles.headerDetails}>
          <MyText>Дата создания: {createdLabel}</MyText>
          <MyText>Задание: {activeReject.taskid ?? '—'}</MyText>
          <MyText>Уровень: {activeReject.level ?? '—'}</MyText>
          {activeReject.reason_detail ? (
            <MyText>Детали: {activeReject.reason_detail}</MyText>
          ) : null}
        </View>

        <View style={styles.headerButtons}>
          <BtnStyle
            style={styles.headerBtnPrimary}
            title="Собрать"
            onPress={onCollectPress}
            disabled={assembleBusy}
          />
          <BtnStyle
            style={styles.headerBtnSecondary}
            title="Удалить группу"
            onPress={onDeleteGroup}
            disabled={assembleBusy || loading}
            color={my_lite_grey}
          />
        </View>
        <BtnStyle
          style={styles.headerClearBtn}
          title="Закрыть без изменений"
          onPress={resetSession}
          color={my_lite_grey}
        />
      </View>
    );
  };

  const TabsBlock = () =>
    rejects.length > 1 ? (
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        style={styles.tabsScroll}
        contentContainerStyle={styles.tabsContent}
      >
        {rejects.map((rej, index) => {
          const active = index === activeTab;
          return (
            <TouchableOpacity
              key={`${rej.id ?? index}-${rej.created_at ?? index}`}
              onPress={() => setActiveTab(index)}
              style={[
                styles.tab,
                {
                  borderColor: active ? greenSelect : textColor,
                  backgroundColor: active ? greenSelect : 'transparent',
                },
              ]}
            >
              <MyText
                style={{
                  color: active ? '#fff' : textColor,
                  fontSize: 14,
                  textAlign: 'center',
                }}
                numberOfLines={1}
                ellipsizeMode="tail"
              >
                {rejectTabTitle(rej, rejects)}
              </MyText>
            </TouchableOpacity>
          );
        })}
      </ScrollView>
    ) : null;

  const ListBlock = () => {
    if (!activeReject?.items?.length) {
      return null;
    }
    return (
      <View
        style={[
          {
            width: '100%',
            // height: state.hDisplay * 0.25,
          },
        ]}
        contentContainerStyle={{
          justifyContent: 'space-evenly',
        }}
        keyboardShouldPersistTaps="handled"
      >
        {activeReject.items.map((item, index) => {
          const problem = isRejectItemProblem(item);
          const rowTextColor = item.check
            ? async_state.black_theme
              ? whiteBack
              : blackBack
            : problem || async_state.scan_camera
            ? whiteBack
            : textColor;
          const rowStyle = item.check
            ? styles.itemChecked
            : problem
            ? styles.itemProblem
            : {
                ...styles.itemDefault,
                borderColor: '#b8b8b8d1',
              };
          return (
            <TouchableOpacity
              key={`${item.position ?? index}-${item.code ?? 'empty'}`}
              activeOpacity={0.85}
              onPress={() => openDetail(item, index)}
              style={[itemRowBase, rowStyle]}
            >
              <MyText
                style={[styles.itemCodeText, { color: rowTextColor }]}
                numberOfLines={1}
              >
                {formatItemCodeShort(item.code)}
              </MyText>
              <MyText style={[styles.itemStatusText, { color: rowTextColor }]}>
                статус: {item.live_status ?? '—'}
              </MyText>
              <MyText style={styles.infoBtnText}>инфо</MyText>
            </TouchableOpacity>
          );
        })}
      </View>
    );
  };

  const detailModalBg = !async_state.black_theme ? whiteBack : blackBack;

  if (assemblePhase === 'ask') {
    return (
      <View
        style={[
          PublicCss.styles.containerAgregation,
          {
            backgroundColor: !async_state.black_theme ? whiteBack : blackBack,
          },
        ]}
      >
        <BackHandlerComponent />
        <ModalUI_noAbs_v1
          text="Напечатать новую этикетку агрегата?"
          textOk="Печать"
          textCancel="Не надо"
          ok={onCollectPrint}
          cancel={onCollectWithoutPrint}
          textAbort="Отмена"
          abort={cancelAssembleAsk}
        />
      </View>
    );
  }

  if (
    (assemblePhase === 'print' && state_aggregation.modal_printer_flag) ||
    assemblePhase === 'existing'
  ) {
    return (
      <View style={PublicCss.styles.containerAgregation}>
        <BackHandlerComponent />
        <BtnTimer
          title="Вернуться"
          onPress={cancelControlWindow}
          time={15}
          style={{ width: '100%', marginTop: 3 }}
        />
        <ModeAggregatePrinter height={state.hDisplay * 0.5} />
        <ModalPrinting
          lvl={assembleLevelRef.current}
          verifyMode={assemblePhase === 'existing' ? 'existing' : undefined}
          completePrinting={
            assemblePhase === 'existing'
              ? completeExistingAggregateFromReject
              : completePrintingFromReject
          }
        />
      </View>
    );
  }

  return (
    <View style={[PublicCss.styles.containerAgregation]}>
      <BackHandlerComponent />
      {rejects.length > 0 ? (
        <ScrollView
          style={{ width: state.wDisplay }}
          contentContainerStyle={styles.listContent}
          keyboardShouldPersistTaps="handled"
        >
          <TabsBlock />
          <HeaderBlock />
          <ListBlock />
        </ScrollView>
      ) : null}
      {!replaceModalOpen ? (
        async_state.scan_camera ? (
          <QRScan scanFunc={rejectScanFunc} {...rejectArrayOverlay}>
            {rejects.length === 0 ? (
              <MyText style={styles.cameraHint}>
                Отсканируйте код вложения, чтобы обработать его состав
              </MyText>
            ) : (
              <MyText style={styles.cameraHint}>
                Отсканируйте код из списка для проверки
              </MyText>
            )}
          </QRScan>
        ) : (
          <View style={styles.containerScaner}>
            <BroadcastReceiverScaner scanFunc={onScan} />
            {rejects.length === 0 ? (
              <GrayInfo text="Отсканируйте код вложения, чтобы обработать его состав" />
            ) : (
              <GrayInfo text="Отсканируйте код из списка для проверки" />
            )}
          </View>
        )
      ) : null}
      <Modal
        visible={detailItem != null && !replaceModalOpen}
        animationType="slide"
        onRequestClose={closeDetail}
      >
        <View style={[styles.modalRoot, { backgroundColor: detailModalBg }]}>
          <ScrollView
            style={styles.modalScroll}
            contentContainerStyle={styles.modalContent}
          >
            <MyText style={styles.modalTitle}>Код</MyText>
            <Text style={[styles.modalValue, { color: textColor }]} selectable>
              {detailItem?.code ?? '—'}
            </Text>
            <MyText style={styles.modalTitle}>Причина</MyText>
            <MyText style={{ color: textColor }}>
              {getReasonLabel(detailItem?.reason)}
            </MyText>
            {detailItem?.reason_detail ? (
              <>
                <MyText style={styles.modalTitle}>Детали</MyText>
                <MyText style={{ color: textColor }}>
                  {detailItem.reason_detail}
                </MyText>
              </>
            ) : null}
            <MyText style={styles.modalTitle}>Исторический статус</MyText>
            <MyText style={{ color: textColor }}>
              {detailItem?.status ?? '—'}
            </MyText>
            <MyText style={styles.modalTitle}>Текущий статус</MyText>
            <MyText style={{ color: textColor }}>
              {detailItem?.live_status ?? '—'}
            </MyText>
            <MyText style={styles.modalTitle}>Исторический агрегат</MyText>
            <Text style={[styles.modalValue, { color: textColor }]} selectable>
              {detailItem?.parent_id ?? '—'}
            </Text>
            <MyText style={styles.modalTitle}>Текущий агрегат</MyText>
            <Text style={[styles.modalValue, { color: textColor }]} selectable>
              {detailItem?.live_parent_id ?? '—'}
            </Text>
          </ScrollView>
          <View style={styles.modalFooter}>
            <View style={PublicCss.styles.btnContainer_sb}>
              <BtnStyle
                title="Заменить"
                onPress={onReplacePress}
                color={tasksGreen}
                style={{ width: state.wDisplay * 0.45 }}
              />
              <BtnStyle
                title="Закрыть"
                onPress={closeDetail}
                style={{ width: state.wDisplay * 0.45 }}
              />
            </View>
            <BtnStyle
              title="Удалить из агрегата"
              onPress={removeItemFromReject}
              color={error}
              style={{ width: '100%' }}
            />
          </View>
        </View>
      </Modal>
      <Modal
        visible={replaceModalOpen}
        animationType="slide"
        onRequestClose={cancelReplace}
      >
        <View style={[styles.modalRoot, { backgroundColor: detailModalBg }]}>
          <BackHandlerComponent />
          <View style={styles.replaceModalScanArea}>
            {replaceScanMessage ? (
              <MyText
                style={[
                  async_state.scan_camera
                    ? styles.replaceScanMessage
                    : styles.replaceScanMessageBroadcast,
                  { color: replaceScanMsgColor },
                ]}
              >
                {replaceScanMessage.split('').join('\u200B')}
              </MyText>
            ) : null}
            {async_state.scan_camera ? (
              <QRScan scanFunc={stableOnReplaceScan} forceSingleScan>
                <MyText style={styles.cameraHint}>
                  Отсканируйте код для замены
                </MyText>
              </QRScan>
            ) : (
              <View
                style={[styles.containerScaner, styles.replaceScanBroadcast]}
              >
                <BroadcastReceiverScaner scanFunc={stableOnReplaceScan} />
                <GrayInfo text="Отсканируйте код для замены" />
              </View>
            )}
            <BtnStyle
              title="Отмена"
              onPress={cancelReplace}
              style={{ width: '100%' }}
              color={my_lite_grey}
            />
          </View>
          {/* <View style={styles.modalFooter}></View> */}
        </View>
      </Modal>
    </View>
  );
});

const styles = StyleSheet.create({
  containerScaner: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    width: state.wDisplay,
  },
  listContent: {
    paddingTop: 8,
    paddingBottom: 8,
    alignItems: 'center',
  },
  headerCard: {
    width: state.wDisplay * 0.97,
    borderRadius: 10,
    padding: 8,
    gap: 4,
    marginBottom: 8,
  },
  headerReasonTitle: {
    fontSize: 17,
    fontWeight: '600',
    marginBottom: 2,
  },
  headerDetails: {
    gap: 4,
    marginBottom: 4,
  },
  headerDetailValue: {
    fontSize: state.wDisplay * 0.049,
  },
  headerButtons: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 8,
    marginTop: 6,
    marginBottom: 4,
  },
  headerBtnPrimary: {
    flex: 1,
  },
  headerBtnSecondary: {
    flex: 1,
  },
  headerClearBtn: {
    alignSelf: 'center',
    marginTop: 2,
  },
  wrapText: {
    flexShrink: 1,
  },
  tabsScroll: {
    maxHeight: 72,
    marginBottom: 6,
    width: state.wDisplay * 0.97,
  },
  tabsContent: {
    alignItems: 'center',
    paddingVertical: 4,
  },
  tab: {
    borderWidth: 1,
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 8,
    marginRight: 8,
    maxWidth: state.wDisplay * 0.7,
  },
  itemRowMain: {
    flex: 1,
    flexShrink: 1,
    marginRight: 8,
  },
  itemDefault: {
    backgroundColor: '#0000004f',
  },
  itemChecked: {
    backgroundColor: '#28ad0d96',
    borderColor: '#28ad0d96',
  },
  itemProblem: {
    backgroundColor: '#df2727e0',
    borderColor: error,
  },
  itemCodeText: {
    marginRight: 6,
    paddingLeft: 4,
    width: '60%',
  },
  itemStatusText: {
    marginRight: 6,
    fontSize: 14,
    width: '25%',
  },
  infoBtn: {
    width: 28,
    height: 28,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#ffffffaa',
    alignItems: 'center',
    justifyContent: 'center',
    // width: '15%',
  },
  infoBtnText: {
    fontSize: 13,
    fontWeight: '400',
    paddingRight: 2,
  },
  cameraHint: {
    color: 'white',
    backgroundColor: '#00000030',
    padding: 5,
    borderRadius: 7,
    fontSize: 22,
    marginTop: 25,
  },
  replaceModalScanArea: {
    flex: 1,
    width: state.wDisplay * 0.96,
    padding: 10,
    alignItems: 'center',
  },
  replaceScanBroadcast: {
    flex: 1,
  },
  replaceScanMessage: {
    backgroundColor: '#00000030',
    padding: 5,
    borderRadius: 7,
    fontSize: 18,
    marginTop: 8,
    alignSelf: 'center',
    maxWidth: state.wDisplay * 0.95,
  },
  replaceScanMessageBroadcast: {
    fontSize: 16,
    textAlign: 'center',
    marginTop: 12,
    paddingHorizontal: 8,
    width: state.wDisplay * 0.95,
    alignSelf: 'center',
  },
  modalRoot: {
    flex: 1,
    paddingTop: state.hDisplay * 0.05,
    width: '100%',
  },
  modalScroll: {
    flex: 1,
  },
  modalContent: {
    paddingHorizontal: 16,
    paddingBottom: 16,
    gap: 4,
  },
  modalTitle: {
    // marginTop: 12,
    color: my_lite_grey,
  },
  modalValue: {
    fontSize: state.wDisplay * 0.049,
  },
  modalFooter: {
    // justifyContent: 'space-between',
    gap: 8,
    paddingLeft: 10,
    paddingRight: 10,
    paddingBottom: 5,
    // alignItems: 'center',
    width: '100%',
  },
});
