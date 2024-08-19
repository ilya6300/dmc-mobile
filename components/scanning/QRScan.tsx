/* eslint-disable react-hooks/exhaustive-deps */
import {
  Alert,
  Pressable,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import React, {useEffect, useLayoutEffect, useState} from 'react';
import {
  Camera,
  Code,
  useCameraDevice,
  useCameraPermission,
  useCodeScanner,
} from 'react-native-vision-camera';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {ResultComponent} from './ResultComponent';
import apiRequest from '../service/api/api.request';
import {mastBlue, whiteBack} from '../../style/var_style';

const QRScan = () => {
  const [modalInfo, setModalInfo] = useState(false);
  const [autoCam, setAutoCam] = useState<any>();
  const [message, setMessgae] = useState<any>('');
  const [snapActive, setSnapActive] = useState(false);

  const device = useCameraDevice('back');

  const {hasPermission, requestPermission} = useCameraPermission();
  useEffect(() => {
    requestPermission();
  }, [hasPermission]);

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

  const [result, setResult] = useState<Object>();

  const barcode = {
    type: '',
    code: '',
    gtin: '',
    production: '',
    status: '',
    dateProduction: '',
    dateSer: '',
    emission_date: '',
    task: '',
    date_task: '',
    status_task: '',
    agregate: '',
  };

  const requestDm = async (dm_id: string) => {
    const dm = await apiRequest.dmInfo(dm_id);
    if (JSON.stringify(dm) === '{}') {
      return setMessgae(`КМ "${dm_id}" - отсутствует в базе!`);
    }
    try {
      barcode.code = dm.dm;
      barcode.gtin = dm.gtin;
      barcode.status = dm.status;

      barcode.emission_date = dm.emission_date;
      const production = await apiRequest.getGtin(dm.gtin);
      barcode.production = production.name;
      if (dm.taskid !== null) {
        barcode.task = dm.taskid;
        const task = await apiRequest.getTask(dm.taskid);
        barcode.dateProduction = task.mandate;
        barcode.date_task = task.date;
        barcode.status_task = task.status;
      } else {
        barcode.task = 'КМ не привязана к заданию';
      }
    } catch (e) {
      console.log(e);
    } finally {
      console.log('Результат: ', barcode);
      setResult(barcode);
      setModalInfo(true);
    }
  };

  const codeScanner = useCodeScanner({
    codeTypes: ['qr', 'ean-13', 'data-matrix'],
    onCodeScanned: (codes: Code[]) => {
      try {
        if (String(codes[0].type) === 'data-matrix') {
          try {
            requestDm(String(codes[0].value));
          } catch (e) {
            console.log(e);
          }
        } else {
          setMessgae(
            `тип: ${String(codes[0].type)}, код: ${String(codes[0].value)}`,
          );
        }
      } catch (e) {
        console.log(e);
      }
    },
  });

  const pressSnap = async () => {
    console.log(snapActive);
    setSnapActive(true);
    // requestDm('0100071439457123215-:GcX0');
  };
  const upSnap = async () => {
    console.log(snapActive);
    setSnapActive(false);
  };

  if (device == null) return Alert.alert('Камера не найдена');
  if (hasPermission) {
    return !modalInfo ? (
      <View style={styles.camContainer}>
        <Pressable style={styles.camBorder}>
          {(snapActive && !autoCam) || autoCam ? (
            <Camera
              style={styles.cam1}
              device={device}
              isActive={true}
              codeScanner={codeScanner}
            />
          ) : (
            <Camera style={styles.cam1} device={device} isActive={true} />
          )}
        </Pressable>
        {!autoCam ? (
          <Pressable
            onPressIn={pressSnap}
            onPressOut={upSnap}
            style={styles.btnCamContainer}>
            <View style={styles.btnCam}>
              <Text style={styles.btnSnap}>СКАНИРОВАТЬ</Text>
            </View>
          </Pressable>
        ) : (
          <></>
        )}
        <View style={styles.messageContainer}>
          <Text>{message}</Text>
        </View>
      </View>
    ) : (
      <ResultComponent
        // setResult={setResult}
        result={result}
        setModalInfo={setModalInfo}
      />
    );
  }
};

const styles = StyleSheet.create({
  cam1: {
    width: '100%',
    height: '100%',
    // flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  modalContainerScanning: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  camContainer: {
    flex: 1,
    width: '100%',
    // position: 'relative',
    gap: 30,
    alignItems: 'center',
    justifyContent: 'center',
    paddingTop: '15%',
    // paddingBottom: '5%',
  },
  camBorder: {
    width: '97%',
    height: '60%',
    // borderWidth: 1,
    borderRadius: 20,
    overflow: 'hidden',
  },
  btnCamContainer: {
    width: '100%',
    borderWidth: 2,
    borderColor: mastBlue,
    borderStyle: 'solid',
    borderTopLeftRadius: 22,
    borderTopRightRadius: 22,
    borderBottomLeftRadius: 50,
    borderBottomRightRadius: 50,
    height: 120,
    overflow: 'hidden',
  },
  btnCam: {
    // borderWidth: 1,
    // borderColor: 'red',
    // borderStyle: 'solid',
    backgroundColor: mastBlue,
    borderRadius: 20,
    width: '101%',
    height: 65,
    alignItems: 'center',
    justifyContent: 'center',
  },
  btnSnap: {
    fontSize: 18,
    color: whiteBack,
    letterSpacing: 2,
  },
  messageContainer: {
    width: '100%',
    height: '20%',
  },
});

export default QRScan;
