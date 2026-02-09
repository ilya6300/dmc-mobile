import { View, Text, Button, StyleSheet, Modal, Pressable } from 'react-native';
import React, { useLayoutEffect, useState } from 'react';
import { error, mastBlue, tasksGreen } from '../../style/var_style';
import { MyText } from '../UI/MyText';
import state_aggregation from '../service/state/state_aggregation';
import async_state from '../service/state/async_state';
// import {
//   hideNavigationBar,
//   showNavigationBar,
// } from 'react-native-navigation-bar-color';
import apiRequest from '../service/api/api.request';
import QRScan from '../scanning/QRScan';
import { BackHandlerComponent } from '../UI/BackHandlerComponent';
import { ProgressBarSeccess } from '../UI/ProgressBarSeccess';
import { observer, toJS } from 'mobx-react-lite';
import { ListChecAgrDm } from './ListChecAgrDm';
import { BroadcastReceiverScaner } from '../scanning/BroadcastReceiverScaner';
import audio_state from '../service/state/audio_state';
// import {ModalLogicVerification} from '../UI/ModalLogicVerification';
import state from '../service/state/state';
import { ModeAgregationComponent } from './ModeAgregationComponent';
import checkDm from './check.dm';
import PublicCss from '../../style/PublicCss';
import Modal6080on from '../UI/Modal6080on';
import state_scan_code from '../service/state/state_scan_code';
import dataUtils from '../service/utils/data.utils';
import { BtnStyle } from '../UI/buttons/BtnStyle';
import state_status from '../service/state/state_status';

export const AggregationPatch = observer(
  ({ agrCode, setAgregationPatch, setAgrCode }) => {
    const [discrepancyFinished, setDiscrepancyFinished] = useState(false);
    // const [collectionIsFinished, setCollectionIsFinished] = useState(false);
    const [clsMsg, setClsMsg] = useState('');
    const [message, setMessage] = useState('');
    const [valueDM, setValueDM] = useState('');
    const [baseGroup, setBaseGroup] = useState([]);
    // const [duble, setDuble] = useState('');
    // // const [dubleAgregate, setDubleAgregate] = useState(agrCode);
    // const [verificationDefect, setVerificationDefect] = useState(false);

    const [modalSwiftFlag, setModalSwiftFlag] = useState(false);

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
      // setCollectionIsFinished(false);
      // setHeaderVisible(true);
      state_aggregation.setParameters('agregationLoading', false);
      setAgregationPatch(false);
      state.setStatusBar(true);
      // showNavigationBar();
    };

    useLayoutEffect(() => {
      state.setStatusBar(false);
      dataUtils.cloneStucture(
        state_aggregation.aggregationCollection.group,
        setBaseGroup,
      );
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
      // setCollectionIsFinished(false);
      setConfirm(false);
    };

    const writeNameAction = name => {
      setConfirm(true);
      setConfirmName(name);
    };

    const completeAggrigate = async () => {
      try {
        // if (res) {
        const group = JSON.parse(
          JSON.stringify(state_aggregation.aggregationCollection.group),
        );
        state_aggregation.filterNewAggregate();
        let value = state_aggregation.aggregationCollection.aggr_gtin;
        if (value?.length === 20 || value?.length === 18) {
          const res = await apiRequest.getAggregationID(value);
          if (res) {
            value = res.unit_id;
          }
        }
        await apiRequest.buildAggregate(value);
        state_aggregation.saveCollectionGroup(group);
        await ungroupDm();
        setDiscrepancyFinished(false);
        closedFinishedModal();
        setConfirm(false);
        state_aggregation.filterActiveGroupAggregation();
        // }
      } catch (e) {
        console.error(e);
      }
    };

    const ungroupDm = async () => {
      try {
        state_aggregation.aggregationCollection.group.forEach(async a => {
          if (!async_state.mode_scan_unit) {
            if (!a.check) {
              if (state_aggregation.aggregationCollection.level === 0) {
                apiRequest.patchDM(
                  a.dm,
                  { aggregate: null },
                  'drop',
                  state_aggregation.aggregationCollection.task,
                );
              } else {
                apiRequest.upDateAggregationID(a.dm, { parent_id: null });
              }
            }
          } else {
            if (a.check && !a.new) {
              if (state_aggregation.aggregationCollection.level === 0) {
                apiRequest.patchDM(
                  a.dm,
                  { aggregate: null },
                  'drop',
                  state_aggregation.aggregationCollection.task,
                );
              } else {
                apiRequest.upDateAggregationID(a.dm, { parent_id: null });
              }
            }
          }
        });
        setConfirm(false);
        state_aggregation.filterActiveGroupAggregation();
      } catch (e) {
        console.error(e);
      } finally {
        // setCollectionIsFinished(false);
        setDiscrepancyFinished(false);
        return true;
      }
    };

    // const updateDefectDm = async () => {
    //   try {
    //     state_aggregation.aggregationCollection.group.forEach(a => {
    //       if (!async_state.mode_scan_unit) {
    //         if (!a.check) {
    //           if (state_aggregation.aggregationCollection.level === 0) {
    //             apiRequest.patchDM(
    //               a.dm,
    //               { aggregate: null, status: 50 },
    //               'defects_v',
    //               state_aggregation.aggregationCollection.task,
    //             );
    //           } else {
    //             apiRequest.upDateAggregationID(a.dm, {
    //               parent_id: null,
    //               status: 50,
    //             });
    //           }
    //         }
    //       } else {
    //         if (a.check && !a.new) {
    //           if (state_aggregation.aggregationCollection.level === 0) {
    //             apiRequest.patchDM(
    //               a.dm,
    //               { aggregate: null, status: 50 },
    //               'defects_v',
    //               state_aggregation.aggregationCollection.task,
    //             );
    //           } else {
    //             apiRequest.upDateAggregationID(a.dm, {
    //               parent_id: null,
    //               status: 50,
    //             });
    //           }
    //         }
    //       }
    //     });
    //     setConfirm(false);
    //   } catch (e) {
    //     console.error(e);
    //   } finally {
    //     // setVerificationDefect(false);
    //     // setCollectionIsFinished(false);
    //     setDiscrepancyFinished(false);
    //     state_aggregation.filterActiveGroupAggregation();
    //   }
    // };

    const AgregateInfo = observer(() => {
      return (
        <View style={styles.containerAgregateInfo}>
          <BackHandlerComponent />
          <ProgressBarSeccess
            counter={state_aggregation.aggregation_counter}
            size={state_aggregation.aggregationCollection.size}
          >
            <MyText style={styles.agregateText}>
              Проверено{' '}
              {!async_state.mode_scan_unit
                ? state_aggregation.aggregation_counter
                : state_aggregation.aggregationCollection.group.length -
                  calcMinusUnit()}{' '}
              / из {state_aggregation.aggregationCollection.size}
            </MyText>
          </ProgressBarSeccess>
          <MyText style={{ color: clsMsg }}>{message}</MyText>
          <ListChecAgrDm height={state.hDisplay * 0.5} />
        </View>
      );
    });

    const scanSeccess = messages => {
      audio_state.soundSeccess();
      setClsMsg(tasksGreen);
      setMessage(messages);
    };

    const scanError = () => {
      audio_state.soundError();
      // setMessage(messages);
    };

    const calcMinusUnit = () => {
      const unitCollection =
        state_aggregation.aggregationCollection.group.filter(
          dm => dm.check && !dm.new,
        );
      return unitCollection.length;
    };

    const checkDM = async dm_id => {
      // const startTime = new Date();
      try {
        // if (dm_id.dm === dubleAgregate) {
        //   return;
        // }
        if (state_aggregation.aggregationCollection.aggr_gtin === dm_id.dm) {
          return setMessage('Отсканирован код текущего агрегата');
        }
        setValueDM(dm_id);
        if (
          state_aggregation.aggregationCollection.group.find(
            dm =>
              dm.dm === dm_id.dm ||
              dm.dm === state_scan_code.checkSsccOr(dm_id.dm),
          )
        ) {
          const dmID = state_aggregation.aggregationCollection.group.find(
            dm =>
              dm.dm === dm_id.dm ||
              dm.dm === state_scan_code.checkSsccOr(dm_id.dm),
          );
          // КМ есть в списке агрегата
          if (!dmID.check) {
            // setDuble(dm_id.dm);
            state_aggregation.editDMGroup(dmID);
            if (!async_state.mode_scan_unit) {
              scanSeccess(`КМ ${dm_id.dm} проверен`);
            } else {
              scanSeccess(`КМ ${dm_id.dm} помечен на изъятие`);
            }
          } else if (dmID.check) {
            state.visibleMessageServer(
              true,
              `Код уже был отсканирован ${dm_id.dm}`,
            );
            return scanError();
          }
        } else {
          // if (
          //   state_aggregation.aggregationCollection.group.length >=
          //     state_aggregation.aggregationCollection.size &&
          //   !async_state.mode_scan_unit
          // ) {
          //   return scanError('Текущий агрегат полон, добавить невозможно');
          // } else

          if (
            (state_aggregation.aggregationCollection.group.length -
              calcMinusUnit() >=
              state_aggregation.aggregationCollection.size &&
              async_state.mode_scan_unit) ||
            (state_aggregation.aggregationCollection.group.length ===
              state_aggregation.aggregationCollection.size &&
              !async_state.mode_scan_unit)
          ) {
            state.visibleMessageServer(
              true,
              'Текущий агрегат полон, добавить невозможно',
            );
            return scanError();
            // return scanError('Текущий агрегат полон, добавить невозможно');
          } else {
            await checkNewDM(dm_id);
          }
        }
      } catch (e) {
        console.error(e);
      }
    };
    const responsHandler = async (dm_id) => {
      // if (!res.isError) {
      // setMessage();
      scanSeccess(`КМ ${dm_id.dm} добавлен в агрегат`);
      state_aggregation.addDMGroup(
        { dm: dm_id.dm, check: true, new: true },
        dm_id.tail,
      );
      state.setScanAllowed(true);
      state.setParameters('modal_60_80', false);
      // } else {

      // }
    };

    const checkNewDM = async dm_id => {
      const res = await checkDm.checkResultCodeAggregate(dm_id.dm, true);
      if (!state_status.status_dm.error) {
        responsHandler(dm_id);
      } else {
        scanError(`${res.error}`);
      }
    };

    const moda6080Ok = async () => {
      // scanSeccess(`КМ ${valueDM} добавлен в агрегат`);
      state_aggregation.addDMGroup(
        { dm: valueDM.dm, check: true, new: true },
        valueDM.tail,
      );
      state.setScanAllowed(true);
      state.setParameters('modal_60_80', false);
    };

    if (discrepancyFinished && !confirm) {
      return (
        <View style={styles.containerAgregationFinished}>
          <View style={styles.infoContainer}>
            <MyText style={styles.infoText}>
              <Text style={{ color: tasksGreen }}>Пересобрать</Text> - добавить
              новые отсканированные марки и автоматически изъять не
              отсканированные
            </MyText>
            <MyText style={styles.infoText}>
              <Text style={{ color: tasksGreen }}>Изъять</Text> -
              неотсканированные марки будут изъяты из текущего агрегата
            </MyText>
            {/* <MyText style={styles.infoText}>
              <Text style={{color: error}}>Отбраковать</Text> -
              неотсканированные марки будут помечены как брак и изъяты
            </MyText> */}
            <MyText style={styles.infoText}>
              <Text style={{ color: mastBlue }}>Продолжить</Text> - продолжить
              работу с агрегированием
            </MyText>
          </View>
          <View style={styles.buttonContainerSerialization}>
            <View style={styles.subContainerBtn}>
              {/* <Button
                color={tasksGreen}
                title="Пересобрать"
                onPress={() => writeNameAction('complete')}
              /> */}
              <BtnStyle
                title="Пересобрать"
                color={tasksGreen}
                style={{ width: state.wDisplay * 0.4 }}
                onPress={() => writeNameAction('complete')}
              />

              {/* <Button
                title="Отбраковать"
                color={error}
                onPress={() => writeNameAction('defected')}
              /> */}
            </View>
            <View style={styles.subContainerBtn}>
              {/* <Button title="Продолжить" onPress={continueAgregation} /> */}
              <BtnStyle
                title="Продолжить"
                style={{ width: state.wDisplay * 0.4 }}
                onPress={continueAgregation}
              />
              {/* <Button
                color={tasksGreen}
                title="Изъять"
                onPress={() => writeNameAction('ungroup')}
              /> */}
              <BtnStyle
                title="Изъять"
                color={tasksGreen}
                style={{ width: state.wDisplay * 0.4 }}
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
                  <Text style={{ color: tasksGreen }}>пересобрать</Text>{' '}
                  агрегат.
                  {async_state.mode_scan_unit
                    ? `изъять отсканированные марки из текущего агрегата и добавить новые
                  отсканированные`
                    : `добавить новые отсканированные марки и автоматически изъять не
                  отсканированные`}
                </MyText>
              </View>
              <View style={styles.buttonContainerSerialization}>
                <View style={styles.subContainerBtn}>
                  {/* <Button title="Пересобрать" onPress={completeAggrigate} /> */}
                  <BtnStyle
                    title="Пересобрать"
                    color={tasksGreen}
                    style={{ width: state.wDisplay * 0.4 }}
                    onPress={completeAggrigate}
                  />
                  {/* <Button
                    color={tasksGreen}
                    title="Закрыть"
                    onPress={continueAgregation}
                  /> */}
                  <BtnStyle
                    title="Закрыть"
                    color={tasksGreen}
                    style={{ width: state.wDisplay * 0.4 }}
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
                  <Text style={{ color: tasksGreen }}>изъять</Text>
                  {async_state.mode_scan_unit
                    ? ` отсканированные коды из текущего агрегата`
                    : ` не отсканированные коды`}
                </MyText>
              </View>
              <View style={styles.buttonContainerSerialization}>
                <View style={styles.subContainerBtn}>
                  {/* <Button title="Изъять" onPress={ungroupDm} /> */}
                  <BtnStyle
                    title="Изъять"
                    // color={tasksGreen}
                    style={{ width: state.wDisplay * 0.4 }}
                    onPress={ungroupDm}
                  />
                  {/* <Button
                    color={tasksGreen}
                    title="Закрыть"
                    onPress={continueAgregation}
                  /> */}
                  <BtnStyle
                    title="Закрыть"
                    color={tasksGreen}
                    style={{ width: state.wDisplay * 0.4 }}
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
            {/* <Button color={tasksGreen} title="Действия" onPress={finished} /> */}
            <BtnStyle
              title="Действия"
              color={tasksGreen}
              style={{ width: state.wDisplay * 0.4 }}
              onPress={finished}
            />
            {/* <Button title="   Выйти   " onPress={closedFinishedModal} /> */}
            <BtnStyle
              title="Выйти"
              style={{ width: state.wDisplay * 0.4 }}
              onPress={closedFinishedModal}
            />
          </View>
          <ModeAgregationComponent
            swiftModeAggr={() => setModalSwiftFlag(true)}
          />
          <Text style={{ color: !async_state.black_theme ? 'black' : 'white' }}>
            Агрегация {state_aggregation.aggregationCollection.aggr_gtin}.
            Задание
            {state_aggregation.aggregationCollection.task}
          </Text>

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
            <View>
              {!state_aggregation.modal_printer_flag ? (
                <BroadcastReceiverScaner scanFunc={checkDM} />
              ) : (
                <></>
              )}
              <AgregateInfo />
            </View>
          )}
          <Modal
            transparent={true}
            animationType="slide"
            visible={modalSwiftFlag}
          >
            <Pressable
              style={PublicCss.styles.modalThemeContainer}
              onPress={() => setModalSwiftFlag(false)}
            >
              <Pressable style={PublicCss.styles.modalVisibleThemeContainer}>
                <Text style={[PublicCss.styles.whiteText, { fontSize: 16 }]}>
                  Подтвердите действие!
                </Text>
                <Text style={[PublicCss.styles.whiteText, { fontSize: 16 }]}>
                  При смене режима работы, все отсканированные коды сбросятся.
                  Хотите продолжить и сбросить изменение текущего агрегата?
                </Text>
                <View style={PublicCss.styles.btnContainer_sb}>
                  {/* <Button title="Подтвердить" onPress={swiftModeAggr} /> */}
                  <BtnStyle
                    title="Подтвердить"
                    style={{ width: state.wDisplay * 0.4 }}
                    onPress={swiftModeAggr}
                  />
                  {/* <Button
                    title="       Отмена       "
                    onPress={() => setModalSwiftFlag(false)}
                  /> */}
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
  containerAgregateInfo: {
    // height: '100%',
    // width: '100%',
    // gap: 15,
  },
});
