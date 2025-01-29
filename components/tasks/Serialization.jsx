import {
  View,
  Text,
  Button,
  StyleSheet,
  ActivityIndicator,
  Alert,
} from 'react-native';
import React, {useEffect, useLayoutEffect, useState} from 'react';
import {hideNavigationBar} from 'react-native-navigation-bar-color';
import {blackBack, error, tasksGreen, whiteBack} from '../../style/var_style';
import apiRequest from '../service/api/api.request';
import async_state from '../service/state/async_state';
import QRScan from '../scanning/QRScan';
import state from '../service/state/state';
import {BroadcastReceiverScaner} from '../scanning/BroadcastReceiverScaner';
// import SoundPlayer from 'react-native-sound-player';
import audio_state from '../service/state/audio_state';
import {observer} from 'mobx-react-lite';
import {MyText} from '../UI/MyText';
import {QueryTaskAgregation} from '../scanning/QueryTaskAgregation';
import state_aggregation from '../service/state/state_aggregation';
import {ModalPrinting} from '../agregation/ModalPrinting';
import {BackHandlerComponent} from '../UI/BackHandlerComponent';
import {ModalExitSerialization} from '../UI/ModalExitSerialization';
import PublicCss from '../../style/PublicCss';
import {GrayInfo} from '../UI/GrayInfo';

export const Serialization = observer(
  ({
    task,
    setSerialization,
    setHeaderVisible,
    autoFlag,
    autoScanBuffer,
    setTaskDano,
    setAutoFlag,
  }) => {
    // const [couterVerification, setCouterVerification] = useState(
    //   state.count_verification,
    // );

    const [query, setQuery] = useState(true);
    const [queryClosed, setQueryClosed] = useState(false);
    const [closedModalFlag, setClosedModalFlag] = useState(false);
    const [arregationActive, setAggregationActive] = useState(false);
    // const [modalPrinting, setModalPrinting] = useState(false);
    const [loadingPage, setLoadingPage] = useState(false);

    useEffect(() => {
      state.setScanAllowed(true);
      state_aggregation.resetaggregationCollection();
      state.readCounterVerification(task.count.verified);
      setHeaderVisible(false);
      apiRequest.updateTask(task.taskid, {status: 7});
      state_aggregation.setTypeAggregation('serialization');
      hideNavigationBar();
      if (autoFlag) {
        serialization(autoScanBuffer);
      }
      if (JSON.stringify(task.dimensions) === '{}') {
        setQuery(false);
        setLoadingPage(true);
      }
    }, []);

    // useEffect(() => {
    // console.log(' == task ==> ', task.use_printed_dm);

    //   try {
    //     if (autoFlag) {
    //       // setAutoFlag(false);
    //       serialization(autoScanBuffer);
    //     }
    //   } catch (e) {
    //     console.error(e);
    //   }
    // }, []);

    const [loadingTasks, setLoadingTasks] = useState(false);
    const updateClosedTask = async statusNumber => {
      state.writeScanMessage('');
      setSerialization(false);
      state_aggregation.setModalPrinterFlag(false);
      setHeaderVisible(true);
      apiRequest.updateTask(task.taskid, {status: statusNumber});
    };
    // const completeTask = async () => {
    // 'completeTask completeTask';
    // setClosedModalFlag(true);
    // };

    const interruptTask = async () => {
      setQueryClosed(true);
      await updateClosedTask(6);
    };
    const [clsBarcodeColor, setClsBarcodeColor] = useState(tasksGreen);
    const scanSeccess = () => {
      setClsBarcodeColor(tasksGreen);

      audio_state.soundSeccess();
    };
    const scanError = async message => {
      audio_state.soundError();
      setClsBarcodeColor(error);
      return await state.writeScanMessage(message);
    };
    let useDM = [];

    // const [blockInterval, setBlockInterval] = useState(false);

    // useEffect(() => {
    //   setTimeout(() => {
    //     setBlockInterval(false);
    //   }, 1000);
    // }, [blockInterval]);

    const serialization = async (dm_id, dubleCam) => {
      try {
        // setAutoFlag(false);
        // setTimeout(() => setAutoFlag(false), 1500);
        if (useDM.includes(dm_id)) {
          state.setScanAllowed(true);
          return;
        }
        console.log('serialization 1');
        if (arregationActive) {
          if (
            state_aggregation.aggregation_counter ===
            state_aggregation.aggregationCollection.size
          ) {
            // setTimeout(() => {
            state.setScanAllowed(true);
            // }, 1000);
            return;
          }
        }
        console.log('serialization 2');
        if (state_aggregation.modal_printer_flag) {
          state.setScanAllowed(true);
          return;
        }
        useDM = [...useDM, dm_id];
        if (state.count_verification >= task.amount && !task.use_printed_dm) {
          state.setScanAllowed(true);
          return;
        }
        let dmScan = null;
        // Сценарий с типографскими КМ
        //раскомментировать if (task.use_printed_dm)
        if (task.use_printed_dm) {
          const validateDM = String(dm_id.match(task.product.gtin));
          console.log(
            ' ===== validateDM =====>',
            validateDM,
            dm_id,
            task.product.gtin,
          );
          if (validateDM !== null) {
            const tail = String(state.dm.match(/.*/)).replace(//, '');
            const numberTail = Number(tail.match(/^\d\d/));

            dmScan = {
              status: 10,
              gtin: task.product.gtin,
              insert_by: 'tsd',
              crpt_state: 10,
              dm_tail: tail,
              task: task.taskid,
              verification_device: 'T',
              volume: 0,
              weight: 0, // 3103 далее 6 знаков
              dm_91: numberTail === 91 ? tail : null,
              dm_92: numberTail === 92 ? tail : null,
              dm_93: numberTail === 93 ? tail : null,
              // dm_8005: 'string', сиги
              crpt_template_idx: task.product.crpt_template_idx,
              dm: dm_id, // убрать хвост
            };
            await apiRequest.postDM(dmScan);
            console.log('tail tail tail', tail, state.dm, dmScan);
          }
          //
        }
        if (dmScan === null) {
          dmScan = await apiRequest.dmInfo(dm_id);
        }
        console.log(' ====== dmScan =====', dmScan);
        if (JSON.stringify(dmScan) === '{}' || dmScan === undefined) {
          if (!task.use_printed_dm) {
            state.setScanAllowed(true);
            return scanError(`КМ "${dm_id}" - отсутствует в базе!`);
          } else {
            const validateDM = dm_id.match(task.gtin);
            console.log(' ===== validateDM =====>', validateDM);
            // vali add
          }
        }
        if (dmScan.gtin !== task.product.gtin) {
          state.setScanAllowed(true);
          return scanError('gtin КМ не соответствует gtin задания ');
        }
        if (dmScan.taskid !== task.taskid && !task.use_printed_dm) {
          state.setScanAllowed(true);
          // return scanError(
          //   `КМ "${dm_id}" - привязан к заданию ${dmScan.taskid}`,
          // );
        }
        if (dmScan.status === 30) {
          state.setScanAllowed(true);
          return scanError(`КМ "${dm_id}" - уже отсканирован`);
        }
        if (dmScan.status === 50) {
          state.setScanAllowed(true);
          return scanError(`КМ "${dm_id}" отбракован!`);
        }
        if (dubleCam) {
          state.setScanAllowed(true);
          return;
        }
        const dateZ = new Date();
        const dateString = JSON.stringify(dateZ);
        const date = dateString.replace(/Z/g, '');
        const updateDM = {
          scandate: JSON.parse(date),
          taskid: task.taskid,
          status: 30,
        };
        console.log('!state.scan_allowed =====>>>>', state.scan_allowed);
        if (!state.scan_allowed) {
          return;
        }
        state.setScanAllowed(false);
        const patch_res = await apiRequest.patchDM(dm_id, updateDM, 'verified');
        console.log('patch_res', patch_res);
        if (patch_res === 200) {
          scanSeccess();
          const completeTasks = async () => {
            // console.log(
            //   task.amount,
            //   state.count_verification,
            //   async_state.auto_task_complite,
            //   state_aggregation.modal_printer_flag,
            // );
            if (
              task.amount === state.count_verification &&
              !task.use_printed_dm
            ) {
              if (
                async_state.auto_task_complite &&
                !state_aggregation.modal_printer_flag
              ) {
                // console.log(
                //   async_state.auto_task_complite,
                //   // modalPrinting,
                //   state_aggregation.modal_printer_flag,
                //   'auto complete',
                // );
                state.visibleMessageServer(
                  true,
                  'Задание завершено автоматически!',
                );
                await closedTasks();
              }
            }
          };
          state.writeScanMessage(`КМ ${dm_id} успешно отсканирован`);
          await completeTasks();
          if (arregationActive) {
            if (dmScan.aggregate !== null) {
              scanError(`КМ "${dm_id}" находится уже в другом агрегате`);
            } else {
              // if (autoFlag) {
              state_aggregation.addDMGroup({dm: dm_id, check: true});
              // }
              if (
                state_aggregation.aggregation_counter ===
                state_aggregation.aggregationCollection.size
              ) {
                if (
                  state_aggregation.aggregationCollection.amount /
                    state_aggregation.aggregationCollection.size !==
                  state_aggregation.aggregationCollection.complete_size_aggregat
                ) {
                  state_aggregation.printCodeAggregation();
                } else {
                  state_aggregation.setCompleteSizeAggregation();
                  state_aggregation.printCodeAggregation();
                  state_aggregation.resetCountAggr();
                }
              }
            }
            // console.log(
            //   'state_aggregation.aggregationCollection',
            //   state_aggregation.aggregationCollection.group,
            // );
          } else {
            state.setScanAllowed(true);
            await completeTasks();
          }
          state.setScanAllowed(true);
        } else {
          state.setScanAllowed(true);
        }
      } catch (e) {
        state.setScanAllowed(true);
        console.error(e);
      }
    };

    const closedTasks = async () => {
      await updateClosedTask(8);
      setTaskDano(true);
    };

    const ClosedModal = () => {
      // if (task.amount === state.count_verification) {
      return (
        <View style={PublicCss.styles.modalContainer}>
          {task.amount === state.count_verification ? (
            <GrayInfo text="Задание полностью собрано, завершить?" />
          ) : (
            <GrayInfo text="Задание собрано не польностью, вы уверены , что хотите завершить его?" />
          )}

          <View style={PublicCss.styles.btnContainer}>
            <Button onPress={closedTasks} title="   Завершить   " />
            <Button
              onPress={() => setClosedModalFlag(false)}
              title="      Вернуться      "
            />
          </View>
        </View>
      );
      // }
    };

    const SerialisationInfo = observer(() => {
      if (loadingPage) {
        return (
          <View style={styles.containerInfo}>
            <BackHandlerComponent />
            <View>
              <Text
                style={[
                  styles.scanMessage,
                  {
                    color: clsBarcodeColor,
                  },
                ]}>
                {state.scan_message}
              </Text>
            </View>
            <MyText style={styles.containerSerializationName}>
              {task.product.name}
            </MyText>
            <View style={styles.containerSerializationVerificationAndDefects}>
              <View style={styles.containerSerializationVerification}>
                <MyText style={styles.taskSerializationText}>
                  Верифицировано из
                  <MyText style={styles.taskSerializationTextAmount}>
                    {task.amount}
                  </MyText>
                </MyText>
                <MyText style={styles.taskSerializationVerificationText}>
                  {state.count_verification}
                </MyText>
              </View>
              {arregationActive ? (
                <View style={styles.containerSerializationDefects}>
                  <MyText style={styles.taskSerializationText}>
                    <View>
                      <View>
                        <MyText style={styles.taskSerializationText}>
                          {state_aggregation.aggregationCollection.pack_name ===
                          ''
                            ? 'Упаковка'
                            : state_aggregation.aggregationCollection.pack_name}
                          :
                        </MyText>
                      </View>
                      <View>
                        <MyText>
                          <MyText style={styles.taskSerializationTextAmount}>
                            {state_aggregation.aggregation_counter}
                          </MyText>
                          из
                          <MyText style={styles.taskSerializationTextAmount}>
                            {state_aggregation.aggregationCollection.size}
                          </MyText>
                        </MyText>
                      </View>
                    </View>
                  </MyText>
                  <MyText>
                    <View>
                      <MyText style={styles.taskSerializationText}>
                        собрано упаковок:
                      </MyText>
                    </View>
                    <View style={styles.taskSerializationTextAmount}>
                      <MyText style>
                        <MyText style={styles.taskSerializationTextAmount}>
                          {
                            state_aggregation.aggregationCollection
                              .complete_size_aggregat
                          }
                        </MyText>{' '}
                        из{' '}
                        <MyText style={styles.taskSerializationTextAmount}>
                          {state_aggregation.aggregationCollection.amount /
                            state_aggregation.aggregationCollection.size}
                        </MyText>
                      </MyText>
                    </View>
                  </MyText>
                </View>
              ) : (
                <></>
              )}
            </View>
          </View>
        );
      }
    });

    if (query) {
      return (
        <QueryTaskAgregation
          autoScanBuffer={autoScanBuffer}
          setAggregationActive={setAggregationActive}
          setQuery={setQuery}
          autoFlag={autoFlag}
          task={task}
          setLoadingPage={setLoadingPage}
          setAutoFlag={setAutoFlag}
          serialization={serialization}
        />
      );
    }
    if (closedModalFlag) {
      return <ClosedModal />;
    }
    if (queryClosed) {
      return (
        <ModalExitSerialization
          interruptTask={interruptTask}
          setQueryClosed={setQueryClosed}
        />
      );
    }
    if (loadingPage) {
      return (
        <View style={styles.containerSerialization}>
          <View style={styles.buttonContainerSerialization}>
            <Button
              onPress={() => setClosedModalFlag(true)}
              title="Завершить"
              color={tasksGreen}
            />
            <Button
              onPress={() => setQueryClosed(true)}
              title="   Прервать   "
            />
          </View>
          {loadingTasks ? (
            <View>
              <ActivityIndicator size="large" color="#00ff00" />
            </View>
          ) : (
            <></>
          )}
          <View style={styles.containerSerializationTaskNumber}>
            <View style={{width: '50%', flexDirection: 'row'}}>
              <Text
                style={{
                  color: !async_state.black_theme ? blackBack : whiteBack,
                  fontSize: 15,
                }}>
                Задание:
              </Text>
              <Text
                style={{
                  color: !async_state.black_theme ? blackBack : whiteBack,
                  fontSize: 15,
                }}>
                {task.taskid}
              </Text>
            </View>

            <View style={{width: '50%', flexDirection: 'row'}}>
              <MyText
                style={{
                  color: !async_state.black_theme ? blackBack : whiteBack,
                  fontSize: 15,
                }}>
                GTIN:
              </MyText>
              <MyText
                style={{
                  color: !async_state.black_theme ? blackBack : whiteBack,
                  fontSize: 15,
                }}>
                {task.product.gtin}
              </MyText>
            </View>
          </View>
          {state_aggregation.modal_printer_flag ? (
            <ModalPrinting
              nextAggregationFunc={() => state_aggregation.nextAggregation()}
            />
          ) : (
            <>
              {async_state.scan_camera ? (
                <>
                  {state.loadingPage ? (
                    <QRScan scanFunc={serialization} color={clsBarcodeColor}>
                      <SerialisationInfo />
                    </QRScan>
                  ) : (
                    <></>
                  )}
                </>
              ) : (
                <View>
                  <BroadcastReceiverScaner scanFunc={serialization} />
                  <SerialisationInfo />
                </View>
              )}
            </>
          )}
        </View>
      );
    }
  },
);

const styles = StyleSheet.create({
  containerSerialization: {
    flex: 1,
    width: '100%',
    marginTop: '5%',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  buttonContainerSerialization: {
    flexDirection: 'row',
    gap: 100,
    justifyContent: 'space-between',
  },
  containerSerializationTaskNumber: {
    flexDirection: 'row',
    justifyContent: 'space-evenly',
    marginTop: '4%',
  },
  containerSerializationNameContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 20,
  },
  containerSerializationName: {
    fontSize: 17,
    textAlign: 'center',
    // color: 'white',
    backgroundColor: async_state.scan_camera ? '#00000030' : 'none',
    padding: 5,
    borderRadius: 8,
  },
  containerSerializationVerificationAndDefects: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  containerSerializationVerification: {
    width: state.wDisplay / 2.2,
  },
  containerSerializationDefects: {
    width: state.wDisplay / 2.2,
    marginTop: 1,
  },
  scanMessage: {
    backgroundColor: async_state.scan_camera ? '#00000030' : 'none',
    padding: 5,
    borderRadius: 8,
  },
  taskSerializationText: {
    // color: 'white',
    backgroundColor: async_state.scan_camera ? '#00000030' : 'none',
    // padding: 5,
    borderRadius: 8,
    fontSize: 16,
  },
  taskSerializationTextAmount: {
    color: tasksGreen,
    fontSize: 22,
    fontWeight: 'bold',
  },
  taskSerializationVerificationText: {
    fontSize: 55,
    color: tasksGreen,
  },
  taskSerializationDefectsText: {
    color: error,
    fontSize: 55,
  },
  containerInfo: {
    // flex: 1,
    height: '80%',
    justifyContent: 'space-between',
  },
  msgCls: {
    color: 'black',
  },
});
