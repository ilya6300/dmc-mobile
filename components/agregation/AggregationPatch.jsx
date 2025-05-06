import {View, Text, Button, StyleSheet} from 'react-native';
import React, {useLayoutEffect, useState} from 'react';
import {error, mastBlue, tasksGreen} from '../../style/var_style';
import {MyText} from '../UI/MyText';
import state_aggregation from '../service/state/state_aggregation';
import async_state from '../service/state/async_state';
import {
  hideNavigationBar,
  showNavigationBar,
} from 'react-native-navigation-bar-color';
import apiRequest from '../service/api/api.request';
import QRScan from '../scanning/QRScan';
import {BackHandlerComponent} from '../UI/BackHandlerComponent';
import {ProgressBarSeccess} from '../UI/ProgressBarSeccess';
import {observer} from 'mobx-react-lite';
import {ListChecAgrDm} from './ListChecAgrDm';
import {BroadcastReceiverScaner} from '../scanning/BroadcastReceiverScaner';
import audio_state from '../service/state/audio_state';
// import {ModalLogicVerification} from '../UI/ModalLogicVerification';
import state from '../service/state/state';
import {ModeAgregationComponent} from './ModeAgregationComponent';
import checkDm from './check.dm';
import PublicCss from '../../style/PublicCss';
import Modal6080on from '../UI/Modal6080on';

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
    // const [modeScan, setModeScan] = useState(async_state.mode_scan_unit);

    const swiftModeAggr = () => {
      if (async_state.mode_scan_unit) {
        async_state.getStoreData('mode_scan_unit', false);
      } else {
        async_state.getStoreData('mode_scan_unit', true);
      }
    };

    const [confirm, setConfirm] = useState(false);
    const [confirmName, setConfirmName] = useState('');

    const closedFinishedModal = () => {
      state_aggregation.resetCountAggr();
      setCollectionIsFinished(false);
      setHeaderVisible(true);
      setAgregationPatch(false);
      showNavigationBar();
    };

    useLayoutEffect(() => {
      hideNavigationBar();
      setHeaderVisible(false);
    }, []);

    const finished = () => {
      const newDM = state_aggregation.aggregationCollection.group.find(
        dm => dm.new === true,
      );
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
      setConfirm(false);
    };

    const writeNameAction = name => {
      setConfirm(true);
      setConfirmName(name);
    };

    const completeAggrigate = async () => {
      try {
        console.log('group', state_aggregation.aggregationCollection.group);

        // await updateParent();
        const newGroupDm = state_aggregation.aggregationCollection.group.filter(
          dm => dm.new === true,
        );

        await apiRequest.buildAggregate(
          newGroupDm,
          state_aggregation.aggregationCollection.aggr_gtin,
        );
        await ungroupDm();
        setDiscrepancyFinished(false);
        closedFinishedModal();
        setConfirm(false);
        state_aggregation.filterActiveGroupAggregation();
      } catch (e) {
        console.error(e);
      }
    };

    const ungroupDm = async () => {
      try {
        state_aggregation.aggregationCollection.group.forEach(a => {
          if (!async_state.mode_scan_unit) {
            if (!a.check) {
              if (state_aggregation.aggregationCollection.level === 0) {
                apiRequest.patchDM(a.dm, {aggregate: null});
              } else {
                apiRequest.upDateAggregationID(a.dm, {parent_id: null});
              }
            }
          } else {
            if (a.check && !a.new) {
              if (state_aggregation.aggregationCollection.level === 0) {
                apiRequest.patchDM(a.dm, {aggregate: null});
              } else {
                apiRequest.upDateAggregationID(a.dm, {parent_id: null});
              }
            }
          }
        });
        setConfirm(false);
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
          if (!async_state.mode_scan_unit) {
            if (!a.check) {
              if (state_aggregation.aggregationCollection.level === 0) {
                apiRequest.patchDM(a.dm, {aggregate: null, status: 50});
              } else {
                apiRequest.upDateAggregationID(a.dm, {
                  parent_id: null,
                  status: 50,
                });
              }
            }
          } else {
            if (a.check && !a.new) {
              if (state_aggregation.aggregationCollection.level === 0) {
                apiRequest.patchDM(a.dm, {aggregate: null, status: 50});
              } else {
                apiRequest.upDateAggregationID(a.dm, {
                  parent_id: null,
                  status: 50,
                });
              }
            }
          }
        });
        setConfirm(false);
      } catch (e) {
        console.error(e);
      } finally {
        setVerificationDefect(false);
        setCollectionIsFinished(false);
        setDiscrepancyFinished(false);
        state_aggregation.filterActiveGroupAggregation();
      }
    };

    const AgregateInfo = observer(() => {
      return (
        <View style={styles.containerAgregateInfo}>
          <BackHandlerComponent />
          <MyText style={{color: clsMsg}}>{message}</MyText>
          <ListChecAgrDm height={state.hDisplay * 0.5} />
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

    const calcMinusUnit = () => {
      const unitCollection =
        state_aggregation.aggregationCollection.group.filter(
          dm => dm.check && !dm.new,
        );
      return unitCollection.length;
    };

    const checkDM = async dm_id => {
      const startTime = new Date();
      try {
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
            if (!async_state.mode_scan_unit) {
              scanSeccess(`КМ ${dm_id} проверен`);
            } else {
              scanSeccess(`КМ ${dm_id} помечен на изъятие`);
            }
          } else if (dmID.check) {
            return scanError(`КМ ${dm_id} уже отсканирован ранее`);
          }
        } else {
          if (
            state_aggregation.aggregationCollection.group.length >=
              state_aggregation.aggregationCollection.size &&
            !async_state.mode_scan_unit
          ) {
            return scanError('Текущий агрегат полон, добавить невозможно');
          } else if (
            state_aggregation.aggregationCollection.group.length -
              calcMinusUnit() >=
              state_aggregation.aggregationCollection.size &&
            async_state.mode_scan_unit
          ) {
            return scanError('Текущий агрегат полон, добавить невозможно');
          } else {
            await checkNewDM(dm_id);
          }
        }
      } catch (e) {
        console.error(e);
      } finally {
      }
    };
    const responsHandler = async (res, dm_id) => {
      console.log('res', res);
      if (!res.isError) {
        setMessage();
        scanSeccess(`КМ ${dm_id} добавлен в агрегат`);
        state_aggregation.addDMGroup({dm: dm_id, check: true, new: true});
        state.setScanAllowed(true);
        state.setParameters('modal_60_80', false);

        // if (
        //   state_aggregation.aggregation_counter ===
        //   state_aggregation.aggregationCollection.size
        // ) {
        //   completeAggrigate();
        // }
      } else {
        return scanError(`${res.error}`);
      }
    };

    const checkNewDM = async dm_id => {
      console.log(valueDM);
      const res = await checkDm.checkAggregation(dm_id);
      await responsHandler(res, dm_id);
    };

    const moda6080Ok = async () => {
      scanSeccess(`КМ ${valueDM} добавлен в агрегат`);
      state_aggregation.addDMGroup({dm: valueDM, check: true, new: true});
      state.setScanAllowed(true);
      state.setParameters('modal_60_80', false);
    };

    if (discrepancyFinished && !confirm) {
      return (
        <View style={styles.containerAgregationFinished}>
          {/* {verificationDefect ? (
            <ModalLogicVerification
              setVerificationDefect={setVerificationDefect}
              updateDefectDm={updateDefectDm}
            />
          ) : (
            <></>
          )} */}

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
                // onPress={completeAggrigate}
                onPress={() => writeNameAction('complete')}
              />

              <Button
                title="Отбраковать"
                color={error}
                // onPress={() => setVerificationDefect(true)}
                onPress={() => writeNameAction('defected')}
              />
            </View>
            <View style={styles.subContainerBtn}>
              <Button title="Продолжить" onPress={continueAgregation} />
              <Button
                color={tasksGreen}
                title="Изъять"
                // onPress={ungroupDm}
                onPress={() => writeNameAction('ungroup')}
              />
            </View>
          </View>
        </View>
      );
    } else if (discrepancyFinished && confirm) {
      return (
        <View style={styles.containerAgregationFinished}>
          {confirmName === 'complete' ? (
            <>
              <View style={styles.infoContainer}>
                <MyText style={styles.infoText}>
                  Вы уверены, что хотите?
                  <Text style={{color: tasksGreen}}>пересобрать</Text> агрегат.
                  {async_state.mode_scan_unit
                    ? `изъять отсканированные марки из текущего агрегата и добавить новые
                  отсканированные`
                    : `добавить новые отсканированные марки и автоматически изъять не
                  отсканированные`}
                </MyText>
              </View>
              <View style={styles.buttonContainerSerialization}>
                <View style={styles.subContainerBtn}>
                  <Button title="Пересобрать" onPress={completeAggrigate} />
                  <Button
                    color={tasksGreen}
                    title="Закрыть"
                    // onPress={ungroupDm}
                    onPress={continueAgregation}
                  />
                </View>
              </View>
            </>
          ) : (
            <></>
          )}
          {confirmName === 'defected' ? (
            <>
              <View style={styles.infoContainer}>
                <MyText style={styles.infoText}>
                  Вы уверены, что хотите?
                  <Text style={{color: error}}>обраковать</Text>
                  {async_state.mode_scan_unit
                    ? ` отсканированные коды из текущего агрегата`
                    : `не отсканированные коды`}
                </MyText>
              </View>
              <View style={styles.buttonContainerSerialization}>
                <View style={styles.subContainerBtn}>
                  <Button
                    title="Отбраковать"
                    color={error}
                    onPress={updateDefectDm}
                  />
                  <Button
                    color={tasksGreen}
                    title="Закрыть"
                    // onPress={ungroupDm}
                    onPress={continueAgregation}
                  />
                </View>
              </View>
            </>
          ) : (
            <></>
          )}
          {confirmName === 'ungroup' ? (
            <>
              <View style={styles.infoContainer}>
                <MyText style={styles.infoText}>
                  Вы уверены, что хотите?
                  <Text style={{color: tasksGreen}}>изъять</Text>
                  {async_state.mode_scan_unit
                    ? ` отсканированные коды из текущего агрегата`
                    : ` не отсканированные коды`}
                </MyText>
              </View>
              <View style={styles.buttonContainerSerialization}>
                <View style={styles.subContainerBtn}>
                  <Button title="Изъять" onPress={ungroupDm} />
                  <Button
                    color={tasksGreen}
                    title="Закрыть"
                    // onPress={ungroupDm}
                    onPress={continueAgregation}
                  />
                </View>
              </View>
            </>
          ) : (
            <></>
          )}
        </View>
      );
    } else {
      return (
        <View style={PublicCss.styles.containerAgregation}>
          {state.modal_60_80 ? (
            <Modal6080on
              ok={moda6080Ok}
              cancel={() => state.setParameters('modal_60_80', false)}
            />
          ) : (
            <></>
          )}
          <View style={styles.buttonContainerSerialization}>
            <Button color={tasksGreen} title="Действия" onPress={finished} />
            <Button title="   Выйти   " onPress={closedFinishedModal} />
          </View>
          <ModeAgregationComponent swiftModeAggr={swiftModeAggr} />
          <Text style={{color: !async_state.black_theme ? 'black' : 'white'}}>
            Агрегация {state_aggregation.aggregationCollection.aggr_gtin}.
            Задание
            {state_aggregation.aggregationCollection.task}
          </Text>
          <ProgressBarSeccess
            counter={state_aggregation.aggregation_counter}
            size={state_aggregation.aggregationCollection.size}>
            <MyText style={styles.agregateText}>
              Проверено{' '}
              {!async_state.mode_scan_unit
                ? state_aggregation.aggregation_counter
                : state_aggregation.aggregationCollection.group.length -
                  calcMinusUnit()}{' '}
              / из {state_aggregation.aggregationCollection.size}
            </MyText>
          </ProgressBarSeccess>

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
  },
  infoText: {
    fontSize: 20,
  },
});
