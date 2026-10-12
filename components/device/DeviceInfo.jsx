import { View, StyleSheet } from 'react-native';
import React from 'react';
import { observer } from 'mobx-react-lite';
import { PingServer } from '../service/service_components/PingServer';
import async_state from '../service/state/async_state';
import { whiteBack, blackBack } from '../../style/var_style';
import { LiveClock } from '../UI/widget/LiveClock';
import { HeaderInfoBar } from '../UI/HeaderInfoBar';

export const DeviceInfoComponent = observer(({ setModalStatistics, active }) => {
  return (
    <View
      style={[
        styles.containerIDClient,
        { backgroundColor: !async_state.black_theme ? whiteBack : blackBack },
      ]}
    >
      <LiveClock />
      {!active ? <HeaderInfoBar/> : null}
      <PingServer setModalStatistics={setModalStatistics} />
    </View>
  );
});

const styles = StyleSheet.create({
  containerIDClient: {
    width: '100%',
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
    position: 'relative',
    height: 33,
    zIndex: 9999,
    paddingLeft: 2,
    paddingRight: 2,
    paddingBottom: 4,
  },
});
