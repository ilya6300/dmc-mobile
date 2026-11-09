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
import IgnorTasksModal from './IgnorTasksModal';
import IgnoreTasks from './IgnoreTasks';
import { AggregateEditArrayPreviewQueue } from './aggregateEditArrayPreview';

export const AggregationPatch = observer(({ setAgregationPatch }) => {
  const [discrepancyFinished, setDiscrepancyFinished] = useState(false);
  const [clsMsg, setClsMsg] = useState('');
  const [message, setMessage] = useState('');
  const [valueDM, setValueDM] = useState('');
  const [baseGroup, setBaseGroup] = useState([]);

  const [modalSwiftFlag, setModalSwiftFlag] = useState(false);
  const [modalTadkCkeckFlag, setModalTadkCkeckFlag] = useState(false);

  const aggregateEditPreviewRef = useRef(null);
  const checkDMRef = useRef(() => {});
  const [aggregateEditOverlayRev, setAggregateEditOverlayRev] = useState(0);

  useEffect(() => {
    aggregateEditPreviewRef.current = new AggregateEditArrayPreviewQueue({
      fetchDmInfo: dm => apiRequest.dmInfo(dm),
      onSessionUpdate: () => setAggregateEditOverlayRev(v => v + 1),
      accentBlue: mastBlue,
      modeScanUnit: async_state.mode_scan_unit,
      matchGroupItem: dm =>
        state_aggregation.aggregationCollection.group.find(
          g => g.dm === dm || g.dm === state_scan_code.checkSsccOr(dm),
        ),
      getAggr6080: () => async_state.aggr_60_80,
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

  const writeNameAction = name => {
    setConfirm(true);
    setConfirmName(name);
  };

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

  // const ungroupDm = async () => {
  //   try {
  //     for (const a of state_aggregation.aggregationCollection.group) {
  //       if (a.new) return;
  //       if (async_state.mode_scan_unit) {
  //         if (a.check) {
  //           if (state_aggregation.aggregationCollection.level === 0) {
  //             await apiRequest.patchDM(
  //               a.dm,
  //               { aggregate: null },
  //               'drop',
  //               state_aggregation.aggregationCollection.task,
  //             );
  //           } else {
  //             await apiRequest.upDateAggregationID(a.dm, { parent_id: null });
  //           }
  //           await state_aggregation.updateWeightAggr(
  //             a.dm,
  //             state_aggregation.aggregationCollection.aggr_gtin,
  //             false,
  //           );
  //         }
  //       } else {
  //         if (!a.check) {
  //           if (state_aggregation.aggregationCollection.level === 0) {
  //             await apiRequest.patchDM(
  //               a.dm,
  //               { aggregate: null },
  //               'drop',
  //               state_aggregation.aggregationCollection.task,
  //             );
  //           } else {
  //             await apiRequest.upDateAggregationID(a.dm, { parent_id: null });
  //           }
  //           await state_aggregation.updateWeightAggr(
  //             a.dm,
  //             state_aggregation.aggregationCollection.aggr_gtin,
  //             false,
  //           );
  //         }
  //       }
  //     }
  //     setConfirm(false);
  //     state_aggregation.filterActiveGroupAggregation();
  //   } catch (e) {
  //     console.error(e);
  //   } finally {
  //     closedFinishedModal();
  //     setConfirm(false);
  //     state_aggregation.filterActiveGroupAggregation();
  //     setDiscrepancyFinished(false);
  //     return true;
  //   }
  // };

  const AgregateInfo = observer(() => {
    return (
      <>
        <BackHandlerComponent />
        {!state_aggregation.save_ignor_tasks && modalTadkCkeckFlag ? (
          <IgnorTasksModal
            funcOk={() => addOk(valueDM)}
            setModalTadkCkeckFlag={setModalTadkCkeckFlag}
          />
        ) : null}
        <IgnoreTasks setModalTadkCkeckFlag={setModalTadkCkeckFlag} />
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
      if (state.modal_60_80 || modalTadkCkeckFlag) {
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
    [modalTadkCkeckFlag, state.modal_60_80],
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

      const dmID = state_aggregation.aggregationCollection.group.find(
        dm =>
          dm.dm === dm_id.dm || dm.dm === state_scan_code.checkSsccOr(dm_id.dm),
      );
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
                scanFunc={
                  useArrayCameraEdit ? onArrayEditScan : checkDM
                }
                color={error}
                arrayScanDispatch={useArrayCameraEdit}
                onArrayCodeLost={useArrayCameraEdit ? onArrayEditLost : undefined}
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
