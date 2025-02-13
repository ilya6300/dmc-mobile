import {View, StyleSheet} from 'react-native';
import React, {useEffect, useState} from 'react';
import DeviceInfo from 'react-native-device-info';
import {MyText} from '../UI/MyText';
import {observer} from 'mobx-react-lite';
import {PingServer} from '../service/service_components/PingServer';

export const DeviceInfoComponent = observer(() => {
  const [device, setDevice] = useState('');
  const getDevice = async () => {
    const deviceInfo = await DeviceInfo.getAndroidId();
    setDevice(deviceInfo);
  };
  useEffect(() => {
    getDevice();
  }, []);
  return (
    <View style={styles.containerIDClient}>
      <MyText>ID клиента {device}</MyText>
      <PingServer />
    </View>
  );
});

const styles = StyleSheet.create({
  containerIDClient: {
    width: '100%',
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingLeft: 10,
    paddingRight: 10,
  },
});
