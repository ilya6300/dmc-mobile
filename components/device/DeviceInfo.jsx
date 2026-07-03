import { View, StyleSheet } from 'react-native';
import React from 'react';
import { observer } from 'mobx-react-lite';
import { PingServer } from '../service/service_components/PingServer';
import async_state from '../service/state/async_state';
import { whiteBack, blackBack } from '../../style/var_style';
import { LiveClock } from '../UI/widget/LiveClock';

export const DeviceInfoComponent = observer(({ setModalStatistics }) => {
  return (
    <View
      style={[
        styles.containerIDClient,
        { backgroundColor: !async_state.black_theme ? whiteBack : blackBack },
      ]}
    >
      <LiveClock />
      <PingServer setModalStatistics={setModalStatistics} />
    </View>
  );
});

const styles = StyleSheet.create({
  containerIDClient: {
    width: '100%',
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    position: 'relative',
    height: 33,
    zIndex: 9999,
  },
});
