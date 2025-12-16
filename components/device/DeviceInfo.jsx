import {View, StyleSheet} from 'react-native';
import React, {useEffect} from 'react';
import DeviceInfo from 'react-native-device-info';
import {MyText} from '../UI/MyText';
import {observer} from 'mobx-react-lite';
import {PingServer} from '../service/service_components/PingServer';
import state from '../service/state/state';
import apiRequest from '../service/api/api.request';
import async_state from '../service/state/async_state';
import { blackBack, whiteBack } from '../../style/var_style';

export const DeviceInfoComponent = observer(() => {
  // const getDevice = async () => {
  //   const deviceInfo = await DeviceInfo.getAndroidId();
  //   state.setParameters('device_id', deviceInfo);
  //   await apiRequest.getHandOverClientID();
  // };
  // useEffect(() => {
  //   getDevice();
  // }, []);
  return (
    <View style={[styles.containerIDClient, {backgroundColor: !async_state.black_theme ? whiteBack : blackBack}]}>
      <MyText>ID клиента {state.device_id}</MyText>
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
    zIndex: 11,
  },
});
