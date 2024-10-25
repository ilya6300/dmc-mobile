import {View, StyleSheet} from 'react-native';
import React, {useEffect, useState} from 'react';
import DeviceInfo from 'react-native-device-info';
import {MyText} from '../UI/MyText';

export const DeviceInfoComponent = () => {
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
    </View>
  );
};

const styles = StyleSheet.create({
  containerIDClient: {
    width: '100%',
    alignItems: 'center',
  },
});
