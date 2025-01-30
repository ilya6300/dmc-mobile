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
import {SwiftSettingComponent} from '../setting/SwiftSettingComponent';
import {ListPrinters} from './ListPrinters';
import {ModeAggregatePrinter} from './ModeAggregatePrinter';

export const Agregation = observer(
  ({agrCode, setHeaderVisible, setAgregationNew}) => {
    // const [countCheck, setCountCheck] = useState(0);
    // let count_aggr = 0;
    const [collectionIsFinished, setCollectionIsFinished] = useState(false);
    const [discrepancyFinished, setDiscrepancyFinished] = useState(false);
    // const [newDm, setNewDm] = useState(false);
    // const [valueDM, setValueDM] = useState('');
    let valueDM = agrCode;
    // const [duble, setDuble] = useState('');
    // const [dubleAgregate, setDubleAgregate] = useState(agrCode);
    const [message, setMessage] = useState('');
    const [clsMsg, setClsMsg] = useState('');
    // const [modalPrinterFlag, setModalPrinterFlag] = useState(false);
    // const [countAggregation, setCountAggregation] = useState(0);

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
      console.log('checkDm.checkAggregation', res);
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
        return scanError(`${res.error}`);
      }
    };

    const nextAggregationFunc = async () => {
      state_aggregation.nextAggregation();
      setMessage('');
    };

    const checkNewDM = async dm_id => {
      if (!state.scan_allowed) {
        return;
      }
      if (dm_id === valueDM) {
        state.setScanAllowed(true);
        return;
      }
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
          console.log(dmID);
          state.setScanAllowed(true);
          return scanError(`КМ ${dm_id} уже в списке!`);
        }
      }
      valueDM = dm_id;

      try {
        const res = await checkDm.checkAggregation(dm_id);
        await responsHandler(res, dm_id);
        // console.log('checkDm.checkAggregation', res);
        // if (!res.isError) {
        //   setMessage();
        //   scanSeccess(`КМ ${dm_id} добавлен в агрегат`);
        //   state_aggregation.addDMGroup({dm: dm_id, check: true, new: true});
        //   state.setScanAllowed(true);

        //   if (
        //     state_aggregation.aggregation_counter ===
        //     state_aggregation.aggregationCollection.size
        //   ) {
        //     completeAggrigate();
        //   }
        // } else {
        //   return scanError(`${res.error}`);
        // }
      } catch (e) {
        console.error(e);
      }
    };

    const closedFinishedModal = () => {
      state_aggregation.setModalPrinterFlag(false);
      state_aggregation.resetCountAggr();
      setCollectionIsFinished(false);
      setHeaderVisible(true);
      setAgregationNew(false);
      // setAgrCode('');
      showNavigationBar();
    };

    const finished = () => {
      setDiscrepancyFinished(true);
    };

    const continueAgregation = async () => {
      setDiscrepancyFinished(false);
      setCollectionIsFinished(false);
    };

    useLayoutEffect(() => {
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
        // closedFinishedModal();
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
          <ListChecAgrDm />
        </View>
      );
    });

    if (!collectionIsFinished && !discrepancyFinished) {
      return (
        <View style={styles.containerAgregation}>
          <View style={styles.buttonContainerSerialization}>
            <Button color={tasksGreen} title="Завершить" onPress={finished} />
            <Button title="   Прервать   " onPress={closedFinishedModal} />
          </View>
          {state_aggregation.modal_printer_flag ? (
            <ModalPrinting
              nextAggregationFunc={nextAggregationFunc}
              // setModalPrinterFlag={setModalPrinterFlag}
            />
          ) : (
            <>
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
              <ModeAggregatePrinter height={state.hDisplay * 0.61} />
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
            </>
          )}
        </View>
      );
    }
    if (collectionIsFinished && !discrepancyFinished) {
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
    if (discrepancyFinished) {
      return (
        <View style={styles.containerAgregationFinished}>
          {/* <GrayInfo text="При агрегирование отсканированы не все марки. Как закрыть агрегацию?" /> */}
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
    // marginTop: '15%',
    // flex: 1,
    width: '100%',
    height: '100%',
    alignItems: 'center',
    gap: 10,
  },
  containerAgregateInfo: {
    height: '100%',
  },
  // camContainer: {
  //   height: '50%',
  //   width: '100%',
  //   alignItems: 'center',
  // },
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
    // backgroundColor: async_state.scan_camera ? '#00000030' : 'none',
    padding: 5,
    borderRadius: 4,
  },
  subContainerBtn: {
    width: '100%',
    // margin: 5,
    display: 'flex',
    // gap: 1,
    justifyContent: 'space-between',
    flexDirection: 'row',
  },
  agregationText: {
    backgroundColor: async_state.scan_camera ? '#00000030' : 'none',
  },
});
