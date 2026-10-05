import React, { useLayoutEffect, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { error, my_lite_grey, tasksGreen } from '../../style/var_style';
import QRScan from '../scanning/QRScan';
import state from '../service/state/state';
import { GrayInfo } from '../UI/GrayInfo';
import { ListChecAgrDm } from './ListChecAgrDm';
// import {
//   hideNavigationBar,
//   showNavigationBar,
// } from 'react-native-navigation-bar-color';
import { observer } from 'mobx-react-lite';
import PublicCss from '../../style/PublicCss';
import { BroadcastReceiverScaner } from '../scanning/BroadcastReceiverScaner';
import apiRequest from '../service/api/api.request';
import async_state from '../service/state/async_state';
import audio_state from '../service/state/audio_state';
import state_aggregation from '../service/state/state_aggregation';
import state_scan_code from '../service/state/state_scan_code';
import state_status from '../service/state/state_status';
import { BackHandlerComponent } from '../UI/BackHandlerComponent';
import { BtnStyle } from '../UI/buttons/BtnStyle';
import { BtnTimer } from '../UI/buttons/BtnTimer';
import Modal6080on from '../UI/Modal6080on';
import { MyText } from '../UI/MyText';
import { ProgressBarSeccess } from '../UI/ProgressBarSeccess';
import checkDm from './check.dm';
import IgnoreTasks from './IgnoreTasks';
import IgnorTasksModal from './IgnorTasksModal';
import { InputBruttoPackage } from './InputBruttoPackage';
import { ModalPrinting } from './ModalPrinting';
import { ModeAggregatePrinter } from './ModeAggregatePrinter';
import { NoCompectCheck } from './NoCompectCheck';
import { TipografiyaAggrInfo } from './TipografiyaAggrInfo';
import { getStructureByLevel } from './aggregationBuild.utils';
import { truncateText, TEXT_LIMIT } from '../service/utils/text.utils';

export const Agregation = observer(({ setAgregationNew }) => {
  const [collectionIsFinished, setCollectionIsFinished] = useState(false);
  const [discrepancyFinished, setDiscrepancyFinished] = useState(false);
  const [finishedProgreeFlag, setFinishedProgreeFlag] = useState(false);
  const [modalTadkCkeckFlag, setModalTadkCkeckFlag] = useState(false);
  const [valueDm, setValueDm] = useState('');
  const [message, setMessage] = useState('');
  const [clsMsg, setClsMsg] = useState('');
  const [resultDM, setResultDm] = useState(null);
  const [aggregateUnit, setAggregateUnit] = useState(0);
  const [queryAggrTypografiya, setQueryAggrTypografiya] = useState(false);
  const [queryNoCompleteParent, setQueryNoCompleteParent] = useState(false);

  const getPrintLevel = () => {
    if (state_aggregation.isParallelBuildForNew()) {
      return state_aggregation.aggregationBuildActiveLvl;
    }
    return state_aggregation.aggregationCollection.level;
  };

  const scanSeccess = messages => {
    audio_state.soundSeccess();
    setClsMsg(tasksGreen);
    setMessage(messages);
    state.setScanAllowed(true);
  };

  const scanError = () => {
    audio_state.soundError();
    setClsMsg(error);
    setMessage(state_status.status_dm.message);
    state.setScanAllowed(true);
  };
  const addOk = (dm_id, tail, res) => {
    scanSeccess(`КМ ${dm_id} добавлен в агрегат`);
    state.setParameters('scan_allowed', true);
    state_aggregation.addDMGroup(
      {
        dm: dm_id,
        check: true,
        new: true,
        weight: res?._dm?.weight,
        status: res?._dm?.status,
      },
      tail,
    );
    state.setScanAllowed(true);
    if (
      state_aggregation.aggregation_counter ===
      state_aggregation.aggregationCollection.size
    ) {
      if (state_aggregation.isParallelBuildForNew()) {
        completeAggrigateNoComplect(undefined);
      } else {
        completeAggrigate();
      }
    }
    state.setParameters('modal_60_80', false);
  };

  const cancel6080 = () => {
    closedFinishedModal();
    state.setParameters('modal_60_80', false);
  };

  const nextAggregationFunc = async () => {
    try {
      setDiscrepancyFinished(false);
      const workLevel = state_aggregation.aggregationCollection.level;

      if (!state_aggregation.isParallelBuildForNew()) {
        const res = await state_aggregation.nextAggregation(workLevel);
        if (res) {
          state_aggregation.resetCountAggr();
          setMessage('');
        }
        return;
      }

      const parentLevel = state_aggregation.aggregationBuildTargetLevel;
      const activeLvl = state_aggregation.aggregationBuildActiveLvl;

      const res = await state_aggregation.nextAggregation(activeLvl);
      const aggrID = await apiRequest.getAggregationID(
        state_aggregation.aggregationCollection.aggr_dm.replace(
          state.reg_x_tail,
          '',
        ),
      );

      if (!res) {
        return;
      }

      if (
        async_state.control_print_aggregation &&
        Number(activeLvl) === Number(parentLevel)
      ) {
        state_aggregation.finishParallelParentAfterBuild();
        state_aggregation.resetCountAggr();
        setQueryNoCompleteParent(false);
        setMessage('');
        return;
      }

      const parentSize = getStructureByLevel(
        state_aggregation.structure_list_aggregation,
        parentLevel,
      )?.size;

      if (Number(parentLevel) === Number(workLevel) + 1) {
        if (
          state_aggregation.aggregation_counter_parent < parentSize &&
          Number(activeLvl) === Number(workLevel) &&
          aggrID
        ) {
          const checkParent = state_aggregation.addDMGroupParent(
            state_aggregation.aggregationCollection.aggr_dm,
            activeLvl,
            aggrID.weight,
          );
          if (
            checkParent &&
            state_aggregation.aggregation_counter_parent === parentSize
          ) {
            state_aggregation.setAggregationBuildActiveLvl(parentLevel);
            state.setParamrtersRetry('function', () =>
              state_aggregation.printCodeAggregation(parentLevel),
            );
            const printRes = await state_aggregation.printCodeAggregation(
              parentLevel,
            );
            if (!async_state.control_print_aggregation && printRes) {
              await state_aggregation.nextAggregation(parentLevel);
              state_aggregation.finishParallelParentAfterBuild();
              state_aggregation.resetCountAggr();
              setMessage('');
            }
            return;
          }
        }
      }

      state_aggregation.resetCountAggr();
      setMessage('');
    } catch (e) {
      console.error(e);
    }
  };

  const addDmAlienTask = dm_id => {
    setModalTadkCkeckFlag(true);
    addOk(dm_id.dm, dm_id.tail, resultDM);
  };

  const checkDMnextAdd = async dm_id => {
    const res = await checkDm.checkResultCodeAggregate(dm_id.dm);
    setResultDm(res);
    if (!state_status.status_dm.error) {
      if (state_aggregation.ignor_tasks && state_aggregation.save_ignor_tasks) {
        addOk(dm_id.dm, dm_id.tail, res);
      } else if (
        state_aggregation.ignor_tasks &&
        !state_aggregation.save_ignor_tasks &&
        res.alienTask
      ) {
        setModalTadkCkeckFlag(true);
      } else {
        addOk(res._dm.dm, dm_id.tail, res);
      }
    } else {
      scanError();
    }
  };

  const checkNewDM = async dm_id => {
    try {
      if (!state.scan_allowed) {
        return;
      }
      state.setParameters('scan_allowed', false);
      setValueDm(dm_id);
      const dmID = state_aggregation.aggregationCollection.group.find(
        dm =>
          dm.dm === dm_id.dm ||
          dm.dm === `00${dm_id.dm}` ||
          `00${dm.dm}` === dm_id.dm,
      );

      if (dmID) {
        audio_state.soundError();
        setClsMsg(my_lite_grey);
        state.setScanAllowed(true);
        return setMessage(`КМ ${dmID.dm} уже в списке!`);
      } else {
        if (
          state_aggregation.aggregation_counter ===
          state_aggregation.aggregationCollection.size
        ) {
          scanError('Агрегат полностью собран');
          return state.setScanAllowed(true);
        }
        checkDMnextAdd(dm_id);
      }
    } catch (e) {
      console.error(e);
    }
  };

  const closedFinishedModal = async status => {
    if (!state_aggregation.aggregationCollection.inWork) {
      await apiRequest.updateTask(
        state_aggregation.aggregationCollection.task,
        {
          status: status,
        },
      );
    }
    state_aggregation.setModalPrinterFlag(false);
    state_aggregation.resetCountAggr();
    setCollectionIsFinished(false);
    setAgregationNew(false);
    state.setStatusBar(true);
    state_aggregation.setParameters('agregationLoading', false);
  };

  const FinishedProcess = () => {
    return (
      <View style={styles.containerAgregationFinished}>
        <BackHandlerComponent />
        <GrayInfo text="Вы уверены, что хотите завершить сборку агрегата текущего задания?" />
        <View style={styles.buttonContainerSerialization}>
          <BtnStyle
            title="Завершить"
            color={tasksGreen}
            style={{ width: state.wDisplay * 0.4 }}
            onPress={() => closedFinishedModal(62)}
          />
          <BtnStyle
            title="Продолжить"
            style={{ width: state.wDisplay * 0.4 }}
            onPress={() => setFinishedProgreeFlag(false)}
          />
        </View>
      </View>
    );
  };

  const closedModalControl = () => {
    setDiscrepancyFinished(false);
    state_aggregation.setParameters('modal_printer_flag', false);
  };

  const compileAgregateBtn = () => {
    console.log('Нажата кнопка сбора агрегата');
    finished();
  };

  const finished = () => {
    setDiscrepancyFinished(true);
  };

  const continueAgregation = async () => {
    setDiscrepancyFinished(false);
    setCollectionIsFinished(false);
  };

  const checkAggregateUnit = () => {
    const amount = state_aggregation.aggregationCollection.amount;
    const structure = state_aggregation.structure_list_aggregation;
    const level = state_aggregation.aggregationCollection.level;
  
    if (!amount || !structure?.length) {
      setAggregateUnit(0);
      return;
    }
  
    let divisor = 1;
    for (let i = 0; i <= level; i++) {
      divisor *= structure[i]?.size || 1;
    }
  
    const fromLeaf = divisor > 0 ? amount / divisor : amount;
  
    // amount уже задан в единицах текущего уровня (напр. 2 паллеты)
    const total =
      level > 0 && amount < divisor && Number.isInteger(amount)
        ? amount
        : Math.floor(fromLeaf);
  
    setAggregateUnit(total);
  };

  useLayoutEffect(() => {
    // state_aggregation.setParameters('weight', 0);
    state_scan_code.type_tipografiya = {};
    state_aggregation.setModalPrinterFlag(false);
    state_aggregation.setParameters('reprint', false);
    setQueryAggrTypografiya(async_state.aggr_tipografiya);
    if (!state_aggregation.aggregationCollection.inWork) {
      apiRequest.updateTask(state_aggregation.aggregationCollection.task, {
        status: 61,
      });
    }
    state.setStatusBar(false);
    checkAggregateUnit();
  }, []);

  const ensureParallelWorkActiveLvl = () => {
    if (state_aggregation.isParallelBuildForNew()) {
      state_aggregation.setAggregationBuildActiveLvl(
        state_aggregation.aggregationCollection.level,
      );
    }
  };

  const completeAggrigate = async () => {
    try {
      ensureParallelWorkActiveLvl();
      state_aggregation.printCodeAggregation(getPrintLevel());
      setDiscrepancyFinished(false);
    } catch (e) {
      console.error(e);
    }
  };

  const completeAggrigateNoComplect = async aggrParent => {
    setQueryNoCompleteParent(false);
    setDiscrepancyFinished(false);
    const func = async () => {
      if (!aggrParent) {
        ensureParallelWorkActiveLvl();
        const res = await state_aggregation.printCodeAggregation(
          state_aggregation.aggregationBuildActiveLvl,
        );
        if (!async_state.control_print_aggregation && res) {
          await nextAggregationFunc();
        }
      } else {
        const parentLvl = state_aggregation.aggregationBuildActiveLvl;
        const res = await state_aggregation.printCodeAggregation(parentLvl);
        if (!async_state.control_print_aggregation && res) {
          await nextAggregationFunc();
        }
      }
    };
    func();
    state.setParamrtersRetry('function', () => func());
  };

  const completeAgregateBtnOne = () => {
    if (state_aggregation.aggregationCollection.groupParent.length === 0) {
      return state.visibleMessageServer(
        true,
        'Агргеация не может быть с нулевым вложением!',
      );
    }
    const parentLevel = state_aggregation.aggregationCollection.level + 1;
    state_aggregation.setAggregationBuildActiveLvl(parentLevel);
    setQueryNoCompleteParent(true);
  };

  const closedParentNoComplete = () => {
    setQueryNoCompleteParent(false);
    state_aggregation.setAggregationBuildActiveLvl(
      state_aggregation.aggregationCollection.level,
    );
  };

  const completePrinting = async aggr_id => {
    const print = await state_scan_code.completePrinting(aggr_id, getPrintLevel());

    if (print.status === 200) {
      nextAggregationFunc();
      state_aggregation.setModalPrinterFlag(false);
    }
  };

  const AgregateInfo = observer(() => {
    return (
      <View style={styles.containerAgregateInfo}>
        <BackHandlerComponent />
        {!state_aggregation.save_ignor_tasks && modalTadkCkeckFlag ? (
          <IgnorTasksModal
            funcOk={() => addDmAlienTask(valueDm)}
            setModalTadkCkeckFlag={setModalTadkCkeckFlag}
          />
        ) : null}

        <IgnoreTasks setModalTadkCkeckFlag={setModalTadkCkeckFlag} />
        {state_aggregation?.weight !== 0 ? (
          <View>
            <MyText>
              Вес: {state_aggregation?.weight.toLocaleString('ru-RU')} г.
            </MyText>
          </View>
        ) : null}
        {async_state.package_weight_controll &&
        state_aggregation.aggregationCollection.level !== 0 ? (
          <InputBruttoPackage />
        ) : null}

        <ProgressBarSeccess
          counter={state_aggregation.aggregation_counter}
          size={state_aggregation.aggregationCollection.size}
        >
          <MyText style={styles.agregateText}>
            Собрано {state_aggregation.aggregation_counter} из{' '}
            {state_aggregation.aggregationCollection.size}
          </MyText>
        </ProgressBarSeccess>

        <MyText
          style={styles.agregationText}
          numberOfLines={2}
          ellipsizeMode="tail"
        >
          Собрано "{state_aggregation.aggregationCollection.pack_name.slice(0, 16)}..."{' '}
          {
            getStructureByLevel(
              state_aggregation.structure_list_aggregation,
              state_aggregation.aggregationCollection.level,
            )?.verified ?? 0
          }{' '}
          из {aggregateUnit }
        </MyText>

        {state_aggregation.isParallelBuildForNew() ? (
          <View>
            <MyText>
              {truncateText(
                getStructureByLevel(
                  state_aggregation.structure_list_aggregation,
                  state_aggregation.aggregationCollection.level + 1,
                )?.name,
                TEXT_LIMIT.INLINE,
              )}
            </MyText>
            <MyText>
              <MyText>
                {
                  state_aggregation.aggregationCollection.groupParent.length
                }
              </MyText>
              {' из '}
              <MyText>
                {
                  getStructureByLevel(
                    state_aggregation.structure_list_aggregation,
                    state_aggregation.aggregationCollection.level + 1,
                  )?.size
                }
              </MyText>
            </MyText>
            <BtnStyle
              title="Собрать"
              color={tasksGreen}
              style={{ width: state.wDisplay * 0.4 }}
              onPress={completeAgregateBtnOne}
              disabled={
                state_aggregation.aggregationCollection.group.length !== 0 ||
                state_aggregation.aggregationCollection.groupParent.length ===
                  0
              }
            />
          </View>
        ) : null}

        <MyText style={{ color: clsMsg }}>
          {message.split('').join('\u200B')}
        </MyText>
        <ListChecAgrDm height={state.hDisplay * 0.55} />
      </View>
    );
  });

  if (queryAggrTypografiya) {
    return (
      <TipografiyaAggrInfo setQueryAggrTypografiya={setQueryAggrTypografiya} />
    );
  }

  if (!collectionIsFinished && !discrepancyFinished && !finishedProgreeFlag) {
    return (
      <View style={PublicCss.styles.containerAgregation}>
        {state.modal_60_80 ? (
          <Modal6080on
            ok={() => addOk(valueDm.dm, undefined, resultDM?.weight)}
            cancel={cancel6080}
          />
        ) : null}
        {!state_aggregation.modal_printer_flag ? (
          <View style={styles.buttonContainerSerialization}>
            <BtnStyle
              title="Собрать"
              color={tasksGreen}
              style={{ width: state.wDisplay * 0.4 }}
              onPress={compileAgregateBtn}
              disabled={
                state_aggregation.aggregationCollection.group.length === 0 ||
                state.visibleSetting
              }
            />

            {/* {!state_aggregation.aggregationCollection.inWork ? (
              <BtnStyle
                title="Завершить"
                color={tasksGreen}
                style={{ width: state.wDisplay * 0.4 }}
                onPress={() => setFinishedProgreeFlag(true)}
                disabled={state.visibleSetting}
              />
            ) : null} */}

            <BtnStyle
              title="Прервать"
              style={{ width: state.wDisplay * 0.4 }}
              onPress={() => closedFinishedModal(61)}
              disabled={state.visibleSetting}
            />
          </View>
        ) : (
          <BtnTimer
            title="Вернуться"
            onPress={closedModalControl}
            time={15}
            style={{ width: '100%', marginTop: 3 }}
          />
        )}
        <ModeAggregatePrinter height={state.hDisplay * 0.5} />
        {!state_aggregation.modal_printer_flag ? (
          <>
            {async_state.scan_camera ? (
              <QRScan scanFunc={checkNewDM}>
                <AgregateInfo />
              </QRScan>
            ) : (
              <View style={{ height: '85%' }}>
                <BroadcastReceiverScaner scanFunc={checkNewDM} />
                <AgregateInfo />
              </View>
            )}
          </>
        ) : (
          <ModalPrinting lvl={getPrintLevel()} completePrinting={completePrinting} />
        )}
        {queryNoCompleteParent ? (
          <View style={styles.confirmOverlay}>
            <NoCompectCheck
              completeAggrigate={() =>
                completeAggrigateNoComplect(
                  state_aggregation.aggregationBuildActiveLvl,
                )
              }
              continueAgregation={closedParentNoComplete}
              info={`${state_aggregation.aggregationCollection.groupParent.length} из ${
                getStructureByLevel(
                  state_aggregation.structure_list_aggregation,
                  state_aggregation.aggregationCollection.level + 1,
                )?.size
              }`}
            />
          </View>
        ) : null}
      </View>
    );
  }
  if (collectionIsFinished && !discrepancyFinished && !finishedProgreeFlag) {
    return (
      <View style={styles.containerAgregationFinished}>
        <BackHandlerComponent />
        <GrayInfo text="Агрегирорание проверено. Завершить задание?" />
        <View style={styles.buttonContainerSerialization}>
          <BtnStyle
            title="Завершить"
            color={tasksGreen}
            style={{ width: state.wDisplay * 0.4 }}
            onPress={finished}
          />
          <BtnStyle
            title="Прервать"
            style={{ width: state.wDisplay * 0.4 }}
            onPress={finished}
          />
        </View>
      </View>
    );
  }
  if (discrepancyFinished && !finishedProgreeFlag) {
    return (
      <NoCompectCheck
        completeAggrigate={completeAggrigate}
        continueAgregation={continueAgregation}
      />
    );
  }
  if (finishedProgreeFlag) {
    return <FinishedProcess />;
  }
});

const styles = StyleSheet.create({
  containerAgregationFinished: {
    flex: 1,
    width: '100%',
    alignItems: 'center',
    justifyContent: 'space-around',
  },
  containerAgregation: {
    width: '100%',
    height: '100%',
    alignItems: 'center',
    gap: 10,
  },
  containerAgregateInfo: {
    height: '100%',
  },
  buttonContainerSerialization: {
    flexDirection: 'row',
    width: '100%',
    justifyContent: 'space-between',
  },
  infoContainer: {
    gap: 15,
  },
  infoText: {
    fontSize: 20,
  },
  agregateText: {
    padding: 5,
    borderRadius: 4,
  },
  subContainerBtn: {
    width: '100%',
    display: 'flex',
    justifyContent: 'space-between',
    flexDirection: 'row',
  },
  agregationText: {
    backgroundColor: async_state.scan_camera ? '#00000030' : 'none',
  },
  confirmOverlay: {
    ...StyleSheet.absoluteFillObject,
    zIndex: 100,
    backgroundColor: '#ffffff',
    justifyContent: 'center',
  },
  btnTimeoutExit: {
    paddingLeft: state.wDisplay * 0.12,
    paddingBottom: 5,
    paddingTop: 5,
    borderRadius: 2,
    flexDirection: 'row',
  },
  btnTimeoutExittext: {
    color: 'white',
    fontSize: 14,
  },
});
