import {
  View,
  Text,
  Button,
  StyleSheet,
  ActivityIndicator,
  Alert,
} from 'react-native';
import React, {useEffect, useState} from 'react';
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
    const [arregationActive, setAggregationActive] = useState(false);
    const [modalPrinting, setModalPrinting] = useState(false);
    const [loadingPage, setLoadingPage] = useState(false);

    useEffect(() => {
      try {
        state_aggregation.resetaggregationCollection();
        state.readCounterVerification(task.count.verified);
        setHeaderVisible(false);
        apiRequest.updateTask(task.taskid, {status: 7});
        state_aggregation.setTypeAggregation('serialization');
        hideNavigationBar();
        if (autoFlag) {
          // setAutoFlag(false);
          serialization(autoScanBuffer);
        }
      } catch (e) {
        console.error(e);
      }
    }, []);

    const [loadingTasks, setLoadingTasks] = useState(false);
    const updateClosedTask = async statusNumber => {
      state.writeScanMessage('');
      setSerialization(false);
      state_aggregation.setModalPrinterFlag(false);
      setHeaderVisible(true);
      apiRequest.updateTask(task.taskid, {status: statusNumber});
    };
    const completeTask = async () => {
      await updateClosedTask(8);
      setTaskDano(true);
    };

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

    const [blockInterval, setBlockInterval] = useState(false);

    useEffect(() => {
      setTimeout(() => {
        setBlockInterval(false);
      }, 1000);
    }, [blockInterval]);

    const serialization = async (dm_id, dubleCam) => {
      try {
        if (useDM.includes(dm_id)) {
          return;
        }
        if (blockInterval) {
          return;
        }
        if (
          state_aggregation.aggregation_counter ===
          state_aggregation.aggregationCollection.size
        ) {
          return;
        }
        if (state_aggregation.modal_printer_flag) {
          return;
        }
        useDM = [...useDM, dm_id];
        if (state.count_verification >= task.amount) {
          return;
        }
        const dmScan = await apiRequest.dmInfo(dm_id);
        if (JSON.stringify(dmScan) === '{}') {
          return scanError(`КМ "${dm_id}" - отсутствует в базе!`);
        }
        if (dmScan.gtin !== task.product.gtin) {
          return scanError('gtin КМ не соответствует gtin задания ');
        }
        if (dmScan.taskid !== task.taskid) {
          return scanError(
            `КМ "${dm_id}" - привязан к заданию ${dmScan.taskid}`,
          );
        }
        if (dmScan.status >= 30) {
          return scanError(`КМ "${dm_id}" - уже отсканирован`);
        }
        if (dmScan.status === 50) {
          return scanError(`КМ "${dm_id}" отбракован!`);
        }
        if (dubleCam) {
          return;
        }
        setBlockInterval(true);
        const dateZ = new Date();
        const dateString = JSON.stringify(dateZ);
        const date = dateString.replace(/Z/g, '');
        const updateDM = {
          scandate: JSON.parse(date),
          taskid: task.taskid,
          status: 30,
        };

        const patch_res = await apiRequest.patchDM(dm_id, updateDM, 'verified');
        console.log('patch_res', patch_res);
        if (patch_res === 200) {
          scanSeccess();
          const completeTasks = async () => {
            if (task.amount === state.count_verification) {
              if (async_state.auto_task_complite && !modalPrinting) {
                state.visibleMessageServer(
                  true,
                  'Задание завершено автоматически!',
                );
                await completeTask();
              }
            }
          };
          state.writeScanMessage(`КМ ${dm_id} успешно отсканирован`);
          if (arregationActive) {
            if (dmScan.aggregate !== null) {
              scanError(`КМ "${dm_id}" находится уже в другом агрегате`);
            } else {
              state_aggregation.addDMGroup({dm: dm_id, check: true});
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
            completeTasks();
          }
        }
      } catch (e) {
        console.error(e);
      }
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
                          {state_aggregation.aggregationCollection.aggr_name ===
                          ''
                            ? 'Упаковка'
                            : state_aggregation.aggregationCollection.aggr_name}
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
        />
      );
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
              onPress={completeTask}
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
