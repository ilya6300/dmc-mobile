import {View, Text, Button, StyleSheet} from 'react-native';
import React, {useState} from 'react';
import {error, mastBlue, tasksGreen} from '../../style/var_style';
import {MyText} from '../UI/MyText';
import state_aggregation from '../service/state/state_aggregation';
import {GrayInfo} from '../UI/GrayInfo';
import async_state from '../service/state/async_state';
import {showNavigationBar} from 'react-native-navigation-bar-color';
import apiRequest from '../service/api/api.request';
import QRScan from '../scanning/QRScan';
import {BackHandlerComponent} from '../UI/BackHandlerComponent';
import {ProgressBarSeccess} from '../UI/ProgressBarSeccess';
import {observer} from 'mobx-react-lite';
import {ListChecAgrDm} from './ListChecAgrDm';
import {BroadcastReceiverScaner} from '../scanning/BroadcastReceiverScaner';
import audio_state from '../service/state/audio_state';
import {ModalLogicVerification} from '../UI/ModalLogicVerification';
import state from '../service/state/state';

export const AggregationPatch = observer(
  ({agrCode, setHeaderVisible, setAgregationPatch, setAgrCode}) => {
    const [discrepancyFinished, setDiscrepancyFinished] = useState(false);
    const [collectionIsFinished, setCollectionIsFinished] = useState(false);
    const [clsMsg, setClsMsg] = useState('');
    const [message, setMessage] = useState('');
    const [valueDM, setValueDM] = useState('');
    const [duble, setDuble] = useState('');
    const [dubleAgregate, setDubleAgregate] = useState(agrCode);
    const [verificationDefect, setVerificationDefect] = useState(false);

    const closedFinishedModal = () => {
      state_aggregation.resetCountAggr();
      setCollectionIsFinished(false);
      setHeaderVisible(true);
      setAgregationPatch(false);
      // setAgrCode('');
      showNavigationBar();
    };

    const finished = () => {
      const newDM = state_aggregation.aggregationCollection.group.find(
        dm => dm.new === true,
      );
      console.log(newDM, 'newDM');
      if (
        state_aggregation.aggregation_counter !==
          state_aggregation.aggregationCollection.size ||
        newDM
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

    const completeAggrigate = async () => {
      try {
        state_aggregation.aggregationCollection.group.forEach(a => {
          if (!a.check) {
            if (state_aggregation.aggregationCollection.level === 0) {
              apiRequest.patchDM(a.dm, {aggregate: null});
            } else {
              apiRequest.upDateAggregationID(a.dm, {parent_id: null});
            }
          }
        });
        const newGroupDm = state_aggregation.aggregationCollection.group.filter(
          dm => dm.new === true,
        );
        await apiRequest.buildAggregate(
          newGroupDm,
          state_aggregation.aggregationCollection.aggr_gtin,
        );
        // state_aggregation.printCodeAggregation();
        setDiscrepancyFinished(false);
        closedFinishedModal();
      } catch (e) {
        console.error(e);
      }
    };

    const ungroupDm = async () => {
      try {
        state_aggregation.aggregationCollection.group.forEach(a => {
          if (!a.check) {
            if (state_aggregation.aggregationCollection.level === 0) {
              apiRequest.patchDM(a.dm, {aggregate: null});
            } else {
              apiRequest.upDateAggregationID(a.dm, {parent_id: null});
            }
          }
        });
        state_aggregation.filterActiveGroupAggregation();
      } catch (e) {
        console.error(e);
      } finally {
        setCollectionIsFinished(false);
        setDiscrepancyFinished(false);
      }
    };

    const updateDefectDm = async () => {
      try {
        state_aggregation.aggregationCollection.group.forEach(a => {
          if (!a.check) {
            apiRequest.patchDM(a.dm, {aggregate: null, status: 50});
          }
        });
      } catch (e) {
        console.error(e);
      } finally {
        setVerificationDefect(false);
        setCollectionIsFinished(false);
        setDiscrepancyFinished(false);
      }
    };

    const AgregateInfo = observer(() => {
      return (
        <View style={styles.containerAgregateInfo}>
          <BackHandlerComponent />
          {/* <ProgressBarSeccess>
          <MyText style={styles.agregateText}>Проверено</MyText>
        </ProgressBarSeccess> */}
          <MyText style={{color: clsMsg}}>{message}</MyText>
          <ListChecAgrDm />
        </View>
      );
    });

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

    const checkDM = async dm_id => {
      console.log(0);
      if (dm_id === dubleAgregate) {
        return;
      }
      if (state_aggregation.aggregationCollection.aggr_gtin === dm_id) {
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
          scanSeccess(`КМ ${dm_id} проверен`);
        } else if (dmID.check) {
          return scanError(`КМ ${dm_id} уже отсканирован ранее`);
        }
      } else {
        if (
          state_aggregation.aggregationCollection.group.length >=
          state_aggregation.aggregationCollection.size
        ) {
          return scanError(
            'КМ не из списка. Текущий агрегат полон, добавить невозможно',
          );
        } else {
          await checkNewDM(dm_id);
        }
      }
    };

    const checkNewDM = async dm_id => {
      const _dm = await apiRequest.dmInfo(dm_id);
      if (JSON.stringify(_dm) !== '{}') {
        if (_dm.status === 50) {
          return scanError(`КМ ${dm_id} помечена как брак`);
        } else if (_dm.gtin !== state_aggregation.aggregationCollection.gtin) {
          return scanError(`GTIN ${dm_id} не соответствует заданию!`);
        } else if (_dm.aggregate !== null && _dm.aggregate !== '') {
          console.log(_dm, '_dm.aggregate');
          return scanError(`КМ ${dm_id} находится в другом агрегате!`);
        } else {
          setMessage();
          scanSeccess(`КМ ${dm_id} добавлен в агрегат`);
          state_aggregation.addDMGroup({dm: dm_id, check: true, new: true});
        }
      } else {
        try {
          const _aggr = await apiRequest.getAggregationID(dm_id);
          const task = await apiRequest.getTask(_aggr.taskid);
          console.log(
            task.product.gtin,
            state_aggregation.aggregationCollection.gtin,
          );
          if (_aggr.status === 50) {
            return scanError(`КМ ${dm_id} помечена как брак`);
          } else if (
            task.product.gtin !== state_aggregation.aggregationCollection.gtin
          ) {
            return scanError(
              `GTIN ${task.product.barcode} не соответствует заданию!`,
            );
          } else if (_aggr.parent_id !== null && _aggr.parent_id !== '') {
            console.log(_aggr, '_dm.aggregate');
            return scanError(`КМ ${dm_id} находится в другом агрегате!`);
          } else {
            setMessage();
            scanSeccess(`КМ ${dm_id} добавлен в агрегат`);
            state_aggregation.addDMGroup({dm: dm_id, check: true, new: true});
          }
        } catch (e) {
          console.error(e);
        }
      }
    };

    if (discrepancyFinished) {
      return (
        <View style={styles.containerAgregationFinished}>
          {verificationDefect ? (
            <ModalLogicVerification
              setVerificationDefect={setVerificationDefect}
              updateDefectDm={updateDefectDm}
            />
          ) : (
            <></>
          )}
          {/* <GrayInfo text="При агрегирование отсканированы не все марки. Как закрыть агрегацию?" /> */}
          <View style={styles.infoContainer}>
            <MyText style={styles.infoText}>
              <Text style={{color: tasksGreen}}>Пересобрать</Text> - добавить
              новые отсканированные марки и автоматически изъять не
              отсканированные
            </MyText>
            <MyText style={styles.infoText}>
              <Text style={{color: tasksGreen}}>Изъять</Text> -
              неотсканированные марки будут изъяты из текущего агрегата
            </MyText>
            <MyText style={styles.infoText}>
              <Text style={{color: error}}>Отбраковать</Text> -
              неотсканированные марки будут помечены как брак и изъяты
            </MyText>
            <MyText style={styles.infoText}>
              <Text style={{color: mastBlue}}>Продолжить</Text> - продолжить
              работу с агрегированием
            </MyText>
          </View>
          <View style={styles.buttonContainerSerialization}>
            <View style={styles.subContainerBtn}>
              <Button
                color={tasksGreen}
                title="Пересобрать"
                onPress={completeAggrigate}
              />

              <Button
                title="Отбраковать"
                color={error}
                onPress={() => setVerificationDefect(true)}
              />
            </View>
            <View style={styles.subContainerBtn}>
              <Button title="Продолжить" onPress={continueAgregation} />
              <Button color={tasksGreen} title="Изъять" onPress={ungroupDm} />
            </View>
          </View>
        </View>
      );
    } else {
      return (
        <View style={styles.containerAgregation}>
          <View style={styles.buttonContainerSerialization}>
            <Button color={tasksGreen} title="Завершить" onPress={finished} />
            <Button title="   Выйти   " onPress={closedFinishedModal} />
          </View>
          <Text style={{color: !async_state.black_theme ? 'black' : 'white'}}>
            Агрегация {state_aggregation.aggregationCollection.aggr_gtin}.
            Задание
            {state_aggregation.aggregationCollection.task}
          </Text>
          <ProgressBarSeccess>
            <MyText style={styles.agregateText}>
              Проверено {state_aggregation.aggregation_counter} / из{' '}
              {state_aggregation.aggregationCollection.size}
            </MyText>
          </ProgressBarSeccess>
          {/* )} */}

          {async_state.scan_camera && !state_aggregation.modal_printer_flag ? (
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
  infoContainer: {
    gap: 15,
  },

  agregateText: {
    // backgroundColor: async_state.scan_camera ? '#00000030' : 'none',
    padding: 5,
    borderRadius: 4,
  },
  subContainerBtn: {
    width: '50%',
    // margin: 5,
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
    gap: 10,
  },
  infoText: {
    fontSize: 20,
  },
});
