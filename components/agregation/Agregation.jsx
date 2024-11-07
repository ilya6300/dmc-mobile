import {View, Text, StyleSheet, Button} from 'react-native';
import React, {useEffect, useState} from 'react';
import {ListChecAgrDm} from './ListChecAgrDm';
import state from '../service/state/state';
import QRScan from '../scanning/QRScan';
import {error, mastBlue, tasksGreen} from '../../style/var_style';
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

export const Agregation = observer(
  ({agrCode, setHeaderVisible, setAgregationNew, setAgrCode}) => {
    // const [countCheck, setCountCheck] = useState(0);
    // let count_aggr = 0;
    const [collectionIsFinished, setCollectionIsFinished] = useState(false);
    const [discrepancyFinished, setDiscrepancyFinished] = useState(false);
    // const [newDm, setNewDm] = useState(false);
    const [valueDM, setValueDM] = useState('');
    const [duble, setDuble] = useState('');
    const [dubleAgregate, setDubleAgregate] = useState(agrCode);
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

    const nextAggregationFunc = async () => {
      state_aggregation.nextAggregation();
      // await apiRequest.buildAggregate();
      // state_aggregation.resetCountAggr();
      // state_aggregation.clearGroupAggregation();
      setMessage('');
    };

    const checkDM = async dm_id => {
      if (dm_id === dubleAgregate) {
        return;
      }
      if (state_aggregation.modal_printer_flag) {
        return;
      }
      setValueDM(dm_id);
      if (
        state_aggregation.aggregationCollection.group.find(
          dm => dm.dm === dm_id,
        )
      ) {
        const dmID = state_aggregation.aggregationCollection.group.find(
          dm => dm.dm === dm_id,
        );
        // КМ есть в списке агрегата
        if (!dmID.check) {
          setDuble(dm_id);
          state_aggregation.editDMGroup(dmID);
          scanSeccess(`КМ ${dm_id} добавлен в агрегат`);
        } else if (dmID.check) {
          return scanError(`КМ ${dm_id} уже отсканирован ранее`);
        }
      } else {
        await checkNewDM(dm_id);
      }
      // console.log(
      //   'state_aggregation.aggregationCollection.complete_size_aggregat',
      //   state_aggregation.aggregationCollection.complete_size_aggregat,
      // );
      if (
        state_aggregation.aggregation_counter ===
        state_aggregation.aggregationCollection.size
      ) {
        if (
          state_aggregation.aggregationCollection.amount /
            state_aggregation.aggregationCollection.size ===
          state_aggregation.aggregationCollection.complete_size_aggregat
        ) {
          state_aggregation.printCodeAggregation();
          setCollectionIsFinished(true);
        } else {
          state_aggregation.printCodeAggregation();
        }
      }
    };

    const checkNewDM = async dm_id => {
      let _dm;
      if (state_aggregation.aggregationCollection.level === 0) {
        _dm = await apiRequest.dmInfo(dm_id);
        if (_dm.gtin !== state_aggregation.aggregationCollection.gtin) {
          return scanError(`GTIN ${dm_id} не соответствует заданию!`);
        } else if (_dm.aggregate !== null) {
          return scanError(`КМ ${dm_id} находится в другом агрегате!`);
        }
      } else {
        _dm = await apiRequest.getAggregationID(dm_id);
        if (_dm.parent_id !== null) {
          return scanError(`КМ ${dm_id} находится в другом агрегате!`);
        }
      }
      console.log(' $ 4 $ $ $ 4 _______________________', _dm, dm_id);
      if (_dm.status === 50) {
        return scanError(`КМ ${dm_id} помечена как брак`);
      } else {
        // setTimeout(() => {
        if (
          state_aggregation.aggregation_counter ===
          state_aggregation.aggregationCollection.size
        ) {
          return;
        } else {
          setMessage();
          scanSeccess(`КМ ${dm_id} добавлен в агрегат`);
          state_aggregation.addDMGroup({dm: dm_id, check: true, new: true});
        }
        // }, 1000);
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
      if (
        state_aggregation.aggregation_counter !==
        state_aggregation.aggregationCollection.size
      ) {
        setDiscrepancyFinished(true);
      } else {
        closedFinishedModal();
      }
    };

    const continueAgregation = async () => {
      setDiscrepancyFinished(false);
      setCollectionIsFinished(false);
    };

    useEffect(() => {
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
              {state_aggregation.aggregationCollection.aggr_dm !== ''
                ? 'Проверено '
                : 'Собрано '}
              {state_aggregation.aggregation_counter} / из{' '}
              {state_aggregation.aggregationCollection.size}
            </MyText>
          </ProgressBarSeccess>
          {state_aggregation.aggregationCollection.aggr_dm === '' ? (
            <MyText style={styles.agregationText}>
              Собрано "{state_aggregation.aggregationCollection.aggr_name}"{' '}
              {state_aggregation.aggregationCollection.complete_size_aggregat}{' '}
              из{' '}
              {state_aggregation.aggregationCollection.amount /
                state_aggregation.aggregationCollection.size}
            </MyText>
          ) : (
            <></>
          )}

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
                    <QRScan scanFunc={checkDM}>
                      <AgregateInfo />
                    </QRScan>
                  ) : (
                    <></>
                  )}
                </>
              ) : (
                <View style={{height: '85%'}}>
                  {!state_aggregation.modal_printer_flag ? (
                    <BroadcastReceiverScaner scanFunc={checkDM} />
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
          <GrayInfo text="При агрегирование отсканированы не все марки. Как закрыть агрегацию?" />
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
