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

    useEffect(() => {
      state.readCounterVerification(task.count.verified);
      setHeaderVisible(false);
      apiRequest.updateTask(task.taskid, {status: 7});
      hideNavigationBar();
      if (autoFlag) {
        setAutoFlag(false);
        serialization(autoScanBuffer);
      }
    }, []);

    const [loadingTasks, setLoadingTasks] = useState(false);
    const updateClosedTask = async statusNumber => {
      state.writeScanMessage('');
      setSerialization(false);
      setHeaderVisible(true);
      apiRequest.updateTask(task.taskid, {status: statusNumber});
    };
    const completeTask = async () => {
      await updateClosedTask(8);
      setTaskDano(true);
    };

    const interruptTask = async () => {
      await updateClosedTask(6);
    };
    const [clsBarcodeColor, setClsBarcodeColor] = useState(tasksGreen);
    const scanSeccess = () => {
      setClsBarcodeColor(tasksGreen);

      audio_state.soundSeccess();
    };
    const scanError = async () => {
      audio_state.soundError();
      setClsBarcodeColor(error);
    };
    let useDM = [];

    const serialization = async (dm_id, dubleCam) => {
      if (useDM.includes(dm_id)) {
        return;
      }

      useDM = [...useDM, dm_id];
      if (state.count_verification >= task.amount) {
        return;
      }

      const dmScan = await apiRequest.dmInfo(dm_id);
      if (JSON.stringify(dmScan) === '{}') {
        scanError();
        return await state.writeScanMessage(
          `КМ "${dm_id}" - отсутствует в базе!`,
        );
      }
      if (dmScan.gtin !== task.product.gtin) {
        scanError();
        return await state.writeScanMessage(
          'gtin КМ не соответствует gtin задания ',
        );
      }
      if (dmScan.status >= 30) {
        if (dmScan.taskid !== task.taskid) {
          scanError();
          return await state.writeScanMessage(
            `КМ "${dm_id}" - привязан к заданию ${dmScan.taskid}`,
          );
        } else {
          scanError();
          return await state.writeScanMessage(
            `КМ "${dm_id}" - уже отсканирован`,
          );
        }
      }
      if (dubleCam) {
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
      try {
        const patch_res = await apiRequest.patchDM(dm_id, updateDM, 'verified');
        if (patch_res === 200) {
          scanSeccess();
          if (task.amount === state.count_verification) {
            if (async_state.auto_task_complite) {
              state.visibleMessageServer(
                true,
                'Задание завершено автоматически!',
              );
              await completeTask();
            }
          }
        }
      } catch (e) {
        console.error(e);
      }
    };

    const SerialisationInfo = observer(() => {
      return (
        <View style={styles.containerInfo}>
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
          <Text style={styles.containerSerializationName}>
            {task.product.name}
          </Text>
          <View style={styles.containerSerializationVerificationAndDefects}>
            <View style={styles.containerSerializationVerification}>
              <Text style={styles.taskSerializationText}>
                Верифицировано из
                <Text style={styles.taskSerializationTextAmount}>
                  {task.amount}
                </Text>
              </Text>
              <Text style={styles.taskSerializationVerificationText}>
                {state.count_verification}
              </Text>
            </View>
          </View>
        </View>
      );
    });
    return (
      <View style={styles.containerSerialization}>
        <View style={styles.buttonContainerSerialization}>
          <Button onPress={completeTask} title="Завершить" color={tasksGreen} />
          <Button onPress={interruptTask} title="   Прервать   " />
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
        {async_state.scan_camera ? (
          <QRScan scanFunc={serialization} color={clsBarcodeColor}>
            <SerialisationInfo />
          </QRScan>
        ) : (
          <View>
            <BroadcastReceiverScaner scanFunc={serialization} />
            <SerialisationInfo />
          </View>
        )}
      </View>
    );
  },
);

const styles = StyleSheet.create({
  containerSerialization: {
    flex: 1,
    width: '100%',
    marginTop: '15%',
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
    fontSize: 20,
    color: 'white',
    backgroundColor: async_state.scan_camera ? '#00000030' : 'none',
    padding: 5,
    borderRadius: 8,
  },
  containerSerializationVerificationAndDefects: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  containerSerializationVerification: {
    alignItems: 'flex-start',
    width: '60%',
  },
  containerSerializationDefects: {
    alignItems: 'flex-end',
    width: '40%',
  },
  scanMessage: {
    backgroundColor: async_state.scan_camera ? '#00000030' : 'none',
    padding: 5,
    borderRadius: 8,
  },
  taskSerializationText: {
    color: 'white',
    backgroundColor: async_state.scan_camera ? '#00000030' : 'none',
    padding: 5,
    borderRadius: 8,
    fontSize: 15,
  },
  taskSerializationTextAmount: {
    color: tasksGreen,
    fontSize: 19,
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
