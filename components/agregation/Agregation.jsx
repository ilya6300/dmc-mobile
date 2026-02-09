import { View, Text, StyleSheet, Button, TouchableOpacity } from 'react-native';
import React, { useLayoutEffect, useState } from 'react';
import { ListChecAgrDm } from './ListChecAgrDm';
import state from '../service/state/state';
import QRScan from '../scanning/QRScan';
import { error, mastBlue, tasksGreen } from '../../style/var_style';
import { GrayInfo } from '../UI/GrayInfo';
// import {
//   hideNavigationBar,
//   showNavigationBar,
// } from 'react-native-navigation-bar-color';
import apiRequest from '../service/api/api.request';
import async_state from '../service/state/async_state';
import { BroadcastReceiverScaner } from '../scanning/BroadcastReceiverScaner';
import audio_state from '../service/state/audio_state';
import { MyText } from '../UI/MyText';
import { observer } from 'mobx-react-lite';
import state_aggregation from '../service/state/state_aggregation';
import { ProgressBarSeccess } from '../UI/ProgressBarSeccess';
import { ModalPrinting } from './ModalPrinting';
import { BackHandlerComponent } from '../UI/BackHandlerComponent';
import checkDm from './check.dm';
import { ModeAggregatePrinter } from './ModeAggregatePrinter';
import PublicCss from '../../style/PublicCss';
import IgnoreTasks from './IgnoreTasks';
import IgnorTasksModal from './IgnorTasksModal';
import { NoCompectCheck } from './NoCompectCheck';
import Modal6080on from '../UI/Modal6080on';
import state_scan_code from '../service/state/state_scan_code';
import { TipografiyaAggrInfo } from './TipografiyaAggrInfo';
import { InputBruttoPackage } from './InputBruttoPackage';
import { BtnTimer } from '../UI/buttons/BtnTimer';
import { BtnStyle } from '../UI/buttons/BtnStyle';
import state_status from '../service/state/state_status';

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

  // const [couting, setCouting] = useState(15);
  // const timeCouting = () => {
  //   let time = 15;
  //   const intervalID = setInterval(() => {
  //     setCouting(time);
  //     time--;
  //     if (time < 0) {
  //       setCouting(0);
  //       clearInterval(intervalID);
  //     }
  //   }, 1000);
  // };

  const scanSeccess = messages => {
    audio_state.soundSeccess();
    setClsMsg(tasksGreen);
    setMessage(messages);
    state.setScanAllowed(true);
  };

  const scanError = () => {
    audio_state.soundError();
    // setClsMsg(error);
    // setMessage(messages);
    state.setScanAllowed(true);
  };
  const addOk = (dm_id, tail, res) => {
    scanSeccess(`КМ ${dm_id} добавлен в агрегат`);
    state_aggregation.addDMGroup(
      { dm: dm_id, check: true, new: true, weight: res?._dm?.weight },
      tail,
    );
    state.setScanAllowed(true);
    if (
      state_aggregation.aggregation_counter ===
      state_aggregation.aggregationCollection.size
    ) {
      completeAggrigate();
    }
    state.setParameters('modal_60_80', false);
  };
  // const responsHandler = async (res, dm_id) => {
  //   if (!res.isError) {
  //     if (state_aggregation.ignor_tasks && state_aggregation.save_ignor_tasks) {
  //       addOk(dm_id.dm, dm_id.tail, res);
  //     } else if (
  //       state_aggregation.ignor_tasks &&
  //       !state_aggregation.save_ignor_tasks
  //     ) {
  //       setModalTadkCkeckFlag(true);
  //     } else {
  //       addOk(dm_id.dm, dm_id.tail, res);
  //     }
  //   } else {
  //     state.setParameters('scan_allowed', true);
  //     return scanError(`${res.error}`);
  //   }
  // };

  const nextAggregationFunc = async () => {
    try {
      setDiscrepancyFinished(false);
      // await state_aggregation.setCompleteSizeAggregation(
      //   state_aggregation.aggregationCollection.level,
      // );
      await state_aggregation.nextAggregation(
        state_aggregation.aggregationCollection.level,
      );
      await state_aggregation.resetCountAggr();
      setMessage('');
    } catch (e) {
      console.error(e);
    }
  };

  const checkNewDM = async dm_id => {
    try {
      if (!state.scan_allowed) {
        return;
      }
      setValueDm(dm_id);
      // const checkResutl = await checkDm.checkResultCodeAggregate(dm_id.dm);
      const dmID = state_aggregation.aggregationCollection.group.find(
        dm =>
          dm.dm === dm_id.dm ||
          dm.dm === `00${dm_id.dm}` ||
          `00${dm.dm}` === dm_id.dm,
      );
      if (
        state_aggregation.aggregation_counter ===
        state_aggregation.aggregationCollection.size
      ) {
        state.setScanAllowed(true);
        state.visibleMessageServer(true, 'Агрегат полностью собран');
        // return scanError(`Агрегат собран.`);
      }
      if (dmID) {
        if (dmID.check) {
          state.setScanAllowed(true);
          return scanError(`КМ ${dm_id.dm} уже в списке!`);
        }
      }
      const res = await checkDm.checkResultCodeAggregate(dm_id.dm);
      if (!state_status.status_dm.error) {
        if (
          state_aggregation.ignor_tasks &&
          state_aggregation.save_ignor_tasks
        ) {
          addOk(dm_id.dm, dm_id.tail, res);
        } else if (
          state_aggregation.ignor_tasks &&
          !state_aggregation.save_ignor_tasks
        ) {
          setModalTadkCkeckFlag(true);
        } else {
          addOk(dm_id.dm, dm_id.tail, res);
        }
      } else {
        scanError();
      }
      // if (res) {
      //   setResultDm(res);
      //   await responsHandler(res, dm_id);
      // }
    } catch (e) {
      console.error(e);
    } finally {
      state.setParameters('scan_allowed', true);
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
    // setHeaderVisible(true);
    setAgregationNew(false);
    state.setStatusBar(true);
    state_aggregation.setParameters('agregationLoading', false);
    // showNavigationBar();
  };

  const FinishedProcess = () => {
    return (
      <View style={styles.containerAgregationFinished}>
        <GrayInfo text="Вы уверены, что хотите завершить сборку агрегата текущего задания?" />
        <View style={styles.buttonContainerSerialization}>
          {/* <Button
            color={tasksGreen}
            title="Завершить"
            onPress={() => closedFinishedModal(62)}
          /> */}
          <BtnStyle
            title="Завершить"
            color={tasksGreen}
            style={{ width: state.wDisplay * 0.4 }}
            onPress={() => closedFinishedModal(62)}
          />
          {/* <Button
            title="   Продолжить   "
            onPress={() => setFinishedProgreeFlag(false)}
          /> */}
          <BtnStyle
            title="Продолжить"
            // color={tasksGreen}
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
    if (state_aggregation.aggregationCollection.level === 0) {
      setAggregateUnit(state_aggregation.aggregationCollection.amount);
    } else if (state_aggregation.aggregationCollection.level === 1) {
      setAggregateUnit(
        state_aggregation.aggregationCollection.amount /
          state_aggregation.structure_list_aggregation[0].size,
      );
    } else if (state_aggregation.aggregationCollection.level === 2) {
      setAggregateUnit(
        state_aggregation.aggregationCollection.amount /
          state_aggregation.structure_list_aggregation[0].size /
          state_aggregation.structure_list_aggregation[1].size,
      );
    }
  };

  useLayoutEffect(() => {
    state_scan_code.type_tipografiya.type_code = '';
    state_aggregation.setModalPrinterFlag(false);
    state_aggregation.setParameters('reprint', false);
    if (!state_aggregation.aggregationCollection.inWork) {
      apiRequest.updateTask(state_aggregation.aggregationCollection.task, {
        status: 61,
      });
    }

    // setHeaderVisible(false);
    // hideNavigationBar();
    state.setStatusBar(false);
    // if (state_aggregation.auto_flag_aggregation) {
    // state_aggregation.incrementCountAggr();
    // }
    // timeCouting();
    checkAggregateUnit();
  }, []);

  const completeAggrigate = async () => {
    const func = async () => {
      try {
        state_aggregation.printCodeAggregation(
          state_aggregation.aggregationCollection.level,
        );

        setDiscrepancyFinished(false);
      } catch (e) {
        console.error(e);
      }
    };
    state.setParamrtersRetry('function', () => func());
    func();
  };

  const completePrinting = async aggr_id => {
    const print = await state_scan_code.completePrinting(
      aggr_id,
      state_aggregation.aggregationCollection.level,
    );

    if (print.status === 200) {
      nextAggregationFunc();
      state_aggregation.setModalPrinterFlag(false);
    }

    // if (aggr_id.dm !== state_aggregation.aggregationCollection.aggr_dm) {
    //   return state.visibleMessageServer(
    //     true,
    //     'Отсканирован неверный код. Для продолжения отсканируйте КМ текущего агрегата. Если КМ не распечатан или потерян, распечатайте повторно',
    //   );
    // }
    // nextAggregationFunc();
    // state_aggregation.setModalPrinterFlag(false);
  };

  const AgregateInfo = observer(() => {
    return (
      <View style={styles.containerAgregateInfo}>
        <BackHandlerComponent />
        {!state_aggregation.save_ignor_tasks && modalTadkCkeckFlag ? (
          <IgnorTasksModal
            funcOk={() => addOk(valueDm.dm, undefined, resultDM?.weight)}
            setModalTadkCkeckFlag={setModalTadkCkeckFlag}
          />
        ) : (
          <></>
        )}
        <ModeAggregatePrinter height={state.hDisplay * 0.56} />
        <IgnoreTasks setModalTadkCkeckFlag={setModalTadkCkeckFlag} />
        {state_aggregation?.weight !== 0 ? (
          <View>
            <MyText>Вес: {state_aggregation?.weight} кг.</MyText>
          </View>
        ) : (
          <></>
        )}
        {async_state.package_weight_controll &&
        state_aggregation.aggregationCollection.level !== 0 ? (
          <InputBruttoPackage />
        ) : (
          <></>
        )}

        <ProgressBarSeccess
          counter={state_aggregation.aggregation_counter}
          size={state_aggregation.aggregationCollection.size}
        >
          <MyText style={styles.agregateText}>
            Собрано {state_aggregation.aggregation_counter} / из{' '}
            {state_aggregation.aggregationCollection.size}
          </MyText>
        </ProgressBarSeccess>

        <MyText style={styles.agregationText}>
          Собрано "{state_aggregation.aggregationCollection.pack_name}"{' '}
          {
            state_aggregation.structure_list_aggregation[
              state_aggregation.aggregationCollection.level
            ].verified
          }{' '}
          из {aggregateUnit / state_aggregation.aggregationCollection.size}
        </MyText>

        <MyText style={{ color: clsMsg }}>{message}</MyText>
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
            cancel={() => state.setParameters('modal_60_80', false)}
          />
        ) : (
          <></>
        )}
        {!state_aggregation.modal_printer_flag ? (
          <View style={styles.buttonContainerSerialization}>
            <BtnStyle
              title="Собрать"
              color={tasksGreen}
              style={{ width: state.wDisplay * 0.4 }}
              onPress={compileAgregateBtn}
              disabled={
                state_aggregation.aggregationCollection.group.length === 0
              }
            />

            {!state_aggregation.aggregationCollection.inWork ? (
              <BtnStyle
                title="Завершить"
                color={tasksGreen}
                style={{ width: state.wDisplay * 0.4 }}
                onPress={() => setFinishedProgreeFlag(true)}
              />
            ) : (
              <></>
            )}

            <BtnStyle
              title="Прервать"
              style={{ width: state.wDisplay * 0.4 }}
              onPress={() => closedFinishedModal(61)}
            />
          </View>
        ) : (
          <BtnTimer title="Вернуться" onPress={closedModalControl} time={15} />
        )}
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
          <ModalPrinting
            lvl={state_aggregation.aggregationCollection.level}
            // nextAggregationFunc={nextAggregationFunc}
            completePrinting={completePrinting}
          />
        )}
      </View>
    );
  }
  if (collectionIsFinished && !discrepancyFinished && !finishedProgreeFlag) {
    return (
      <View style={styles.containerAgregationFinished}>
        <GrayInfo text="Агрегирорание проверено. Завершить задание?" />
        <View style={styles.buttonContainerSerialization}>
          {/* <Button color={tasksGreen} title="Завершить" onPress={finished} /> */}
          <BtnStyle
            title="Завершить"
            color={tasksGreen}
            style={{ width: state.wDisplay * 0.4 }}
            onPress={finished}
          />
          {/* <Button title="   Прервать   " onPress={finished} /> */}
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
