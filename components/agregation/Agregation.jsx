import {View, Text, StyleSheet, Button} from 'react-native';
import React, {useLayoutEffect, useState} from 'react';
import {ListChecAgrDm} from './ListChecAgrDm';
import state from '../service/state/state';
import QRScan from '../scanning/QRScan';
import {error, tasksGreen} from '../../style/var_style';
import {GrayInfo} from '../UI/GrayInfo';
import {
  hideNavigationBar,
  showNavigationBar,
} from 'react-native-navigation-bar-color';
import apiRequest from '../service/api/api.request';
import async_state from '../service/state/async_state';
import {BroadcastReceiverScaner} from '../scanning/BroadcastReceiverScaner';
import audio_state from '../service/state/audio_state';
import {MyText} from '../UI/MyText';
import {observer} from 'mobx-react-lite';
import state_aggregation from '../service/state/state_aggregation';
import {ProgressBarSeccess} from '../UI/ProgressBarSeccess';
import {ModalPrinting} from './ModalPrinting';
import {BackHandlerComponent} from '../UI/BackHandlerComponent';
import checkDm from './check.dm';
import {ModeAggregatePrinter} from './ModeAggregatePrinter';
import PublicCss from '../../style/PublicCss';
import IgnoreTasks from './IgnoreTasks';

export const Agregation = observer(
  ({agrCode, setHeaderVisible, setAgregationNew}) => {
    const [collectionIsFinished, setCollectionIsFinished] = useState(false);
    const [discrepancyFinished, setDiscrepancyFinished] = useState(false);
    const [finishedProgreeFlag, setFinishedProgreeFlag] = useState(false);
    // let valueDM = agrCode;
    const [message, setMessage] = useState('');
    const [clsMsg, setClsMsg] = useState('');

    const scanSeccess = messages => {
      audio_state.soundSeccess();
      setClsMsg(tasksGreen);
      setMessage(messages);
    };

    const scanError = messages => {
      audio_state.soundError();
      setClsMsg(error);
      setMessage(messages);
    };

    const responsHandler = async (res, dm_id) => {
      if (!res.isError) {
        setMessage();
        scanSeccess(`КМ ${dm_id} добавлен в агрегат`);
        state_aggregation.addDMGroup({dm: dm_id, check: true, new: true});
        state.setScanAllowed(true);

        if (
          state_aggregation.aggregation_counter ===
          state_aggregation.aggregationCollection.size
        ) {
          completeAggrigate();
        }
      } else {
        state.setParameters('scan_allowed', true);
        return scanError(`${res.error}`);
      }
    };

    const nextAggregationFunc = async () => {
      setDiscrepancyFinished(false);
      state_aggregation.nextAggregation();
      setMessage('');
    };

    const checkNewDM = async dm_id => {
      if (!state.scan_allowed) {
        return;
      }
      console.log(1111111);
      // if (dm_id === valueDM) {
      //   state.setScanAllowed(true);
      //   return;
      // }
      const dmID = state_aggregation.aggregationCollection.group.find(
        dm => dm.dm === dm_id,
      );
      if (
        state_aggregation.aggregation_counter ===
        state_aggregation.aggregationCollection.size
      ) {
        state.setScanAllowed(true);
        return scanError(`Агрегат собран.`);
      }
      if (dmID) {
        if (dmID.check) {
          state.setScanAllowed(true);
          return scanError(`КМ ${dm_id} уже в списке!`);
        }
      }
      // valueDM = dm_id;

      try {
        const res = await checkDm.checkAggregation(dm_id);
        await responsHandler(res, dm_id);
      } catch (e) {
        console.error(e);
      } finally {
        state.setParameters('scan_allowed', true);
      }
    };

    const closedFinishedModal = async status => {
      await apiRequest.updateTask(
        state_aggregation.aggregationCollection.task,
        {
          status: status,
        },
      );
      state_aggregation.setModalPrinterFlag(false);
      state_aggregation.resetCountAggr();
      setCollectionIsFinished(false);
      setHeaderVisible(true);
      setAgregationNew(false);
      showNavigationBar();
    };

    const FinishedProcess = () => {
      return (
        <View style={styles.containerAgregationFinished}>
          <GrayInfo text="Вы уверены, что хотите завершить сборку агрегата текущего задания?" />
          <View style={styles.buttonContainerSerialization}>
            <Button
              color={tasksGreen}
              title="Завершить"
              onPress={() => closedFinishedModal(62)}
            />
            <Button
              title="   Продолжить   "
              onPress={() => setFinishedProgreeFlag(false)}
            />
          </View>
        </View>
      );
    };

    const finished = () => {
      setDiscrepancyFinished(true);
    };

    const continueAgregation = async () => {
      setDiscrepancyFinished(false);
      setCollectionIsFinished(false);
    };

    useLayoutEffect(() => {
      apiRequest.updateTask(state_aggregation.aggregationCollection.task, {
        status: 61,
      });
      setHeaderVisible(false);
      hideNavigationBar();
      if (state_aggregation.auto_flag_aggregation) {
        state_aggregation.incrementCountAggr();
      }
    }, []);

    const completeAggrigate = async () => {
      try {
        state_aggregation.printCodeAggregation();
        setDiscrepancyFinished(false);
      } catch (e) {
        console.error(e);
      }
    };

    const AgregateInfo = observer(() => {
      return (
        <View style={styles.containerAgregateInfo}>
          <BackHandlerComponent />
          <ProgressBarSeccess>
            <MyText style={styles.agregateText}>
              Собрано {state_aggregation.aggregation_counter} / из{' '}
              {state_aggregation.aggregationCollection.size}
            </MyText>
          </ProgressBarSeccess>

          <MyText style={styles.agregationText}>
            Собрано "{state_aggregation.aggregationCollection.pack_name}"{' '}
            {state_aggregation.aggregationCollection.complete_size_aggregat} из{' '}
            {state_aggregation.aggregationCollection.amount /
              state_aggregation.aggregationCollection.size}
          </MyText>

          <MyText style={{color: clsMsg}}>{message}</MyText>
          <ListChecAgrDm height={state.hDisplay * 0.65} />
        </View>
      );
    });

    if (!collectionIsFinished && !discrepancyFinished && !finishedProgreeFlag) {
      return (
        <View style={PublicCss.styles.containerAgregation}>
          {/* {!state_aggregation.modal_printer_flag ? ( */}
          <View style={styles.buttonContainerSerialization}>
            {!state_aggregation.modal_printer_flag ? (
              <Button color={tasksGreen} title="Собрать" onPress={finished} />
            ) : (
              <></>
            )}

            <Button
              color={tasksGreen}
              title="Завершить"
              onPress={() => setFinishedProgreeFlag(true)}
            />
            <Button
              title="   Прервать   "
              onPress={() => closedFinishedModal(61)}
            />
          </View>
          {/* // ) : ( // <></>
          // )} */}
          <ModeAggregatePrinter height={state.hDisplay * 0.61} />
          <IgnoreTasks />
          {state_aggregation.modal_printer_flag ? (
            <ModalPrinting nextAggregationFunc={nextAggregationFunc} />
          ) : (
            <View>
              <View>
                {state_aggregation.aggregationCollection.printing_date !==
                null ? (
                  <Button
                    title="Повтор печати"
                    onPress={async () =>
                      await apiRequest.tsdPrinting(
                        state_aggregation.aggregationCollection.printing_date,
                      )
                    }
                  />
                ) : (
                  <></>
                )}
              </View>
              {state_aggregation.aggregationCollection.aggr_gtin !== '' ? (
                <Text
                  style={{color: !async_state.black_theme ? 'black' : 'white'}}>
                  Агрегация {state_aggregation.aggregationCollection.aggr_dm}.
                  Задание
                  {state_aggregation.aggregationCollection.task}
                </Text>
              ) : (
                <Text
                  style={{color: !async_state.black_theme ? 'black' : 'white'}}>
                  Агрегация. Задание{' '}
                  {state_aggregation.aggregationCollection.task}
                </Text>
              )}

              {async_state.scan_camera &&
              !state_aggregation.modal_printer_flag ? (
                <>
                  {state.loadingPage ? (
                    <QRScan scanFunc={checkNewDM}>
                      <AgregateInfo />
                    </QRScan>
                  ) : (
                    <></>
                  )}
                </>
              ) : (
                <View style={{height: '85%'}}>
                  {!state_aggregation.modal_printer_flag ? (
                    <BroadcastReceiverScaner scanFunc={checkNewDM} />
                  ) : (
                    <></>
                  )}
                  <AgregateInfo />
                </View>
              )}
            </View>
          )}
        </View>
      );
    }
    if (collectionIsFinished && !discrepancyFinished && !finishedProgreeFlag) {
      return (
        <View style={styles.containerAgregationFinished}>
          <GrayInfo text="Агрегирорание проверено. Завершить задание?" />
          <View style={styles.buttonContainerSerialization}>
            <Button color={tasksGreen} title="Завершить" onPress={finished} />
            <Button title="   Прервать   " onPress={finished} />
          </View>
        </View>
      );
    }
    if (discrepancyFinished && !finishedProgreeFlag) {
      return (
        <View style={styles.containerAgregationFinished}>
          <View style={styles.infoContainer}>
            {state_aggregation.aggregation_counter !==
            state_aggregation.aggregationCollection.size ? (
              <MyText style={styles.infoText}>
                <Text style={{color: tasksGreen}}>Собрать</Text> - агрегат
                собран не полностью {state_aggregation.aggregation_counter} из{' '}
                {state_aggregation.aggregationCollection.size}. Если вы уверены,
                что хотите закрыть неполный агрегат, нажмите - "Собрать"
              </MyText>
            ) : (
              <MyText style={styles.infoText}>
                <Text style={{color: tasksGreen}}>Собрать</Text> - собрать
                агрегат
              </MyText>
            )}
          </View>
          <View style={styles.buttonContainerSerialization}>
            <View style={styles.subContainerBtn}>
              <Button
                color={tasksGreen}
                title="     Собрать     "
                onPress={completeAggrigate}
              />
              <Button title="Продолжить" onPress={continueAgregation} />
            </View>
          </View>
        </View>
      );
    }
    if (finishedProgreeFlag) {
      return <FinishedProcess />;
    }
  },
);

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
});
