import {View, Text, StyleSheet} from 'react-native';
import React, {useEffect, useState} from 'react';
import DeviceInfo from 'react-native-device-info';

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
      <Text>ID клиента {device}</Text>
    </View>
  );
};

const styles = StyleSheet.create({
  containerIDClient: {
    width: '100%',
    alignItems: 'center',
  },
});
