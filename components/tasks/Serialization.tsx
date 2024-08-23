/* eslint-disable react-hooks/exhaustive-deps */
import {View, Text, Button, StyleSheet, Alert} from 'react-native';
import React, {useEffect, useLayoutEffect, useState} from 'react';
import {
  hideNavigationBar,
  showNavigationBar,
} from 'react-native-navigation-bar-color';
import {error, tasksGreen} from '../../style/var_style';
import {
  Camera,
  Code,
  useCameraDevice,
  useCameraPermission,
  useCodeScanner,
} from 'react-native-vision-camera';
import AsyncStorage from '@react-native-async-storage/async-storage';
import apiRequest from '../service/api/api.request';
import {ScanBtn} from '../UI/ScanBtn';

export const Serialization = ({
  task,
  setSerialization,
  setHeaderVisible,
  setTasks,
  dmHistory,
  setDmHistory,
  autoFlag,
  autoScanBuffer,
}) => {
  const {hasPermission, requestPermission} = useCameraPermission();
  useEffect(() => {
    requestPermission();
  }, [hasPermission]);

  useEffect(() => {
    setHeaderVisible(false);
    apiRequest.updateTask(task.taskid, {status: 7});
    hideNavigationBar();
    if (autoFlag) {
      console.log(autoScanBuffer);
      serialization(autoScanBuffer);
    }
  }, []);

  const closedModalSerialisation = async () => {
    const updateTasks = await apiRequest.getAllTasks(5, 0);
    console.log(updateTasks);
    setTasks(updateTasks);
    setTimeout(() => {
      setSerialization(false);
      setHeaderVisible(true);
      showNavigationBar();
    }, 2000);
  };

  const completeTask = async () => {
    try {
      apiRequest.updateTask(task.taskid, {status: 8});
    } catch (e) {
      console.log(e);
    } finally {
      await closedModalSerialisation();
    }
  };

  const interruptTask = async () => {
    try {
      apiRequest.updateTask(task.taskid, {status: 6});
    } catch (e) {
      console.log(e);
    } finally {
      await closedModalSerialisation();
    }
  };

  const device = useCameraDevice('back');
  const [snapActive, setSnapActive] = useState(false);
  const [message, setMessage] = useState('');

  const pressSnap = async () => {
    console.log(snapActive);
    setSnapActive(true);
  };
  const upSnap = async () => {
    console.log(snapActive);
    setSnapActive(false);
  };

  const codeScanner = useCodeScanner({
    codeTypes: ['data-matrix'],
    onCodeScanned: (codes: Code[]) => {
      if (dmHistory === String(codes[0].value) && dmHistory !== '') {
        return;
      }
      // try {
      if (String(codes[0].type) === 'data-matrix') {
        try {
          setDmHistory(String(codes[0].value));
          serialization(String(codes[0].value));
        } catch (e) {
          console.log(e);
        }
      }
    },
  });

  const serialization = async (dm_id: string) => {
    const dmScan = await apiRequest.dmInfo(dm_id);
    if (JSON.stringify(dmScan) === '{}') {
      return setMessage(`КМ "${dm_id}" - отсутствует в базе!`);
    }
    if (dmScan.gtin !== task.product.gtin) {
      return setMessage('gtin КМ не соответствует gtin задания ');
    }
    if (dmScan.status >= 30) {
      if (dmScan.taskid !== task.taskid) {
        return setMessage(
          `КМ "${dm_id}" - привязан к заданию ${dmScan.taskid}`,
        );
      } else {
        return setMessage(`КМ "${dm_id}" - уже отсканирован`);
      }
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
      console.log('date', date);
      const patch_res = await apiRequest.patchDM(dm_id, updateDM);
      if (patch_res === 200) {
        setMessage(`КМ "${dm_id}" - успешно отсканирован`);
        apiRequest.updateCountTask(
          task.taskid,
          'verified',
          couterVerification + 1,
        );
        setCouterVerification(couterVerification + 1);
      }
    } catch (e) {
      console.error(e);
    }
  };

  const [autoCam, setAutoCam] = useState<any>();

  const checkAutoCam = async () => {
    try {
      if (String(await AsyncStorage.getItem('auto_camera')) === 'true') {
        setAutoCam(true);
      } else {
        setAutoCam(false);
      }
    } catch (e) {
      console.log(e);
    }
  };
  useLayoutEffect(() => {
    checkAutoCam();
  }, []);

  const [couterVerification, setCouterVerification] = useState(
    task.count.verified,
  );

  if (device == null) {
    return Alert.alert('Камера не найдена');
  }
  if (hasPermission) {
    return (
      <View style={styles.containerSerialization}>
        <View style={styles.buttonContainerSerialization}>
          <Button onPress={completeTask} title="Завершить" color={tasksGreen} />
          <Button onPress={interruptTask} title="   Прервать   " />
        </View>
        {/* <Button title="test" onPress={Test} /> */}
        <View style={styles.containerSerializationTaskNumber}>
          <View style={styles.containerSerializationTaskNumber}>
            <Text style={styles.taskSerializationText}>Задание:</Text>
            <Text style={styles.taskSerializationText}> {task.taskid}</Text>
          </View>
          <View style={styles.containerSerializationTaskNumber}>
            <Text style={styles.taskSerializationText}>GTIN:</Text>
            <Text style={styles.taskSerializationText}>
              {' '}
              {task.product.gtin}
            </Text>
          </View>
        </View>

        <View style={styles.camBorder}>
          {(snapActive && !autoCam) || autoCam ? (
            <Camera
              style={styles.cam}
              device={device}
              isActive={true}
              codeScanner={codeScanner}
            />
          ) : (
            <Camera style={styles.cam} device={device} isActive={true} />
          )}
        </View>
        <View>
          <Text>{message}</Text>
        </View>
        <View style={styles.containerSerializationNameContainer}>
          <Text style={styles.containerSerializationName}>
            {task.product.name}
          </Text>
        </View>

        <View style={styles.containerSerializationVerificationAndDefects}>
          <View style={styles.containerSerializationVerification}>
            <Text style={styles.taskSerializationText}>
              Верифицировано из
              <Text style={styles.taskSerializationTextAmount}>
                {task.amount}
              </Text>
            </Text>
            <Text style={styles.taskSerializationVerificationText}>
              {/* {task.count.verified} */}
              {couterVerification}
            </Text>
          </View>
          <View style={styles.containerSerializationDefects}>
            <Text style={styles.taskSerializationText}>Отбраковано</Text>
            <Text style={styles.taskSerializationDefectsText}>
              {task.count.defects}
            </Text>
          </View>
        </View>
        {!autoCam ? (
          <ScanBtn press={true} onPressIn={pressSnap} onPressOut={upSnap} />
        ) : (
          <></>
        )}
      </View>
    );
  }
};

const styles = StyleSheet.create({
  containerSerialization: {
    flex: 1,
    width: '100%',
    // marginTop: 60,
    marginTop: '15%',
  },
  buttonContainerSerialization: {
    flexDirection: 'row',
    // alignItems: 'center',
    justifyContent: 'space-between',
  },
  containerSerializationTaskNumber: {
    flexDirection: 'row',
    // alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: '4%',
  },
  containerSerializationNameContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    height: '10%',
  },
  containerSerializationName: {
    fontSize: 20,
    color: 'black',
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
  taskSerializationText: {
    color: 'black',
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
  camBorder: {
    // width: '97%',
    // height: '60%',
    // borderWidth: 1,
    marginTop: 20,
    borderRadius: 20,
    overflow: 'hidden',
    height: '25%',
  },
  cam: {
    width: '100%',
    height: '100%',
    // marginTop: 20,
  },
});
