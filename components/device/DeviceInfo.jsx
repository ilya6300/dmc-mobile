import {View, StyleSheet} from 'react-native';
import React, {useEffect, useState} from 'react';
import DeviceInfo from 'react-native-device-info';
import {MyText} from '../UI/MyText';
import apiRequest from '../service/api/api.request';
import {error, tasksGreen} from '../../style/var_style';
import state from '../service/state/state';
import {observer} from 'mobx-react-lite';

export const DeviceInfoComponent = observer(() => {
  const [device, setDevice] = useState('');
  const getDevice = async () => {
    const deviceInfo = await DeviceInfo.getAndroidId();
    setDevice(deviceInfo);
  };

  const pingServer = async () => {
    const ping = await apiRequest.testServer();
    console.log('ping r=>', ping);
  };
  // setInterval(pingServer, 60000);
  useEffect(() => {
    pingServer();
    getDevice();
  }, []);
  return (
    <View style={styles.containerIDClient}>
      <MyText>ID клиента {device}</MyText>
      <View style={styles.onlineContainer}>
        <MyText>{state.pingName}</MyText>
        <View
          style={[
            styles.indicatorOnline,
            {
              backgroundColor: state.pingIndicator,
              borderColor: state.pingBorder,
            },
          ]}></View>
      </View>
    </View>
  );
});

const styles = StyleSheet.create({
  containerIDClient: {
    width: '100%',
    flexDirection: 'row',
    // alignItems: '',
    justifyContent: 'space-between',
    paddingLeft: 10,
    paddingRight: 10,
  },
  indicatorOnline: {
    width: 15,
    height: 15,
    borderWidth: 2,
    borderStyle: 'solid',
    borderRadius: 50,
  },
  onlineContainer: {
    display: 'flex',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
});
