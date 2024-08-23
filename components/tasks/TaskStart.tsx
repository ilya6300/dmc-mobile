import {View, Text, StyleSheet, Alert, Button} from 'react-native';
import React, {useEffect, useLayoutEffect, useState} from 'react';
import {
  Camera,
  Code,
  useCameraDevice,
  useCameraPermission,
  useCodeScanner,
} from 'react-native-vision-camera';
import {mastBlue} from '../../style/var_style';
import apiRequest from '../service/api/api.request';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {ScanBtn} from '../UI/ScanBtn';

export const TaskStart = ({
  setAutoScanBuffer,
  setAutoOpenTask,
  setSerialization,
  setTask,
  setAutoFlag,
  setDmHistory,
  openListTasks,
}) => {
  const [snapActive, setSnapActive] = useState(false);
  const [autoCam, setAutoCam] = useState<any>();
  const device = useCameraDevice('back');
  const pressSnap = async () => {
    console.log(snapActive);
    setSnapActive(true);
  };
  const upSnap = async () => {
    console.log(snapActive);
    setSnapActive(false);
  };

  // useEffect(() => {
  // beginAutoSerialization('0107630632852727215>tRTZ');
  // }, []);
  const {hasPermission, requestPermission} = useCameraPermission();
  useEffect(() => {
    setTimeout(() => {
      requestPermission();
    }, 4000);
  }, [hasPermission]);

  const beginAutoSerialization = async (dmCode: any) => {
    const dm = await apiRequest.dmInfo(dmCode);
    setAutoScanBuffer(dmCode);
    setDmHistory(dmCode);
    try {
      const task = await apiRequest.getTask(dm.taskid);
      setTask(task);
      setAutoFlag(true);
    } catch (e) {
      console.log(e);
    } finally {
      setAutoOpenTask(false);
      setSerialization(true);
    }
  };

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

  const codeScanner = useCodeScanner({
    codeTypes: ['data-matrix'],
    onCodeScanned: (codes: Code[]) => {
      if (String(codes[0].type) === 'data-matrix') {
        try {
          beginAutoSerialization(String(codes[0].value));
        } catch (e) {
          console.log(e);
        }
      }
    },
  });

  if (device == null) {
    return Alert.alert('Камера не найдена');
  }
  return (
    <View style={styles.containerSerialization}>
      {(snapActive && !autoCam) || autoCam ? (
        <View style={styles.camBorder}>
          <Camera
            style={styles.cam}
            device={device}
            isActive={true}
            codeScanner={codeScanner}
          />
        </View>
      ) : (
        <View style={styles.camRed}>
          <Camera style={styles.cam} device={device} isActive={true} />
        </View>
      )}
      <Text style={styles.infoText}>
        Отсканируйте код маркировки или выберите задание из списка для начала
        сериализации
      </Text>
      {!autoCam ? (
        <ScanBtn press={snapActive} onPressIn={pressSnap} onPressOut={upSnap} />
      ) : (
        <></>
      )}
      <Button onPress={openListTasks} title="Выбрать задание из списка" />
    </View>
  );
};

const styles = StyleSheet.create({
  containerSerialization: {
    flex: 1,
    width: '100%',
    // marginTop: '5%',
    marginBottom: '15%',
    // alignItems: 'center',
    justifyContent: 'space-between',
  },
  camBorder: {
    marginTop: 20,
    borderRadius: 20,
    overflow: 'hidden',
    height: '45%',
  },
  cam: {
    width: '100%',
    height: '100%',
  },
  camRed: {
    marginTop: 20,
    borderRadius: 20,
    overflow: 'hidden',
    height: '45%',
  },
  infoText: {
    fontSize: 22,
  },
});
