import { View, StyleSheet, Text, ScrollView } from 'react-native';
import React, { useEffect, useState } from 'react';
import DeviceInfo from 'react-native-device-info';
import { MyText } from '../UI/MyText';
import { observer } from 'mobx-react-lite';
import { PingServer } from '../service/service_components/PingServer';
import state from '../service/state/state';
import apiRequest from '../service/api/api.request';
import async_state from '../service/state/async_state';
import {
  blackBack,
  mastBlue,
  tasksGreen,
  whiteBack,
} from '../../style/var_style';
import { ModalUI_v1 } from '../UI/modal/ModalUI_v1';
import state_diagostik from '../service/state/state_diagostik';
import { PortStatisticsItem } from './PortStatisticsItem';
import { HeaderInfoBar } from '../UI/HeaderInfoBar';
import { LiveClock } from '../UI/widget/LiveClock';
import PublicCss from '../../style/PublicCss';

export const DeviceInfoComponent = observer(() => {
  const [modalStatistics, setModalStatistics] = useState(false);
  const [message, setMessage] = useState('');
  return (
    <View
      style={[
        styles.containerIDClient,
        { backgroundColor: !async_state.black_theme ? whiteBack : blackBack },
      ]}
    >
      <LiveClock />
      <PingServer setModalStatistics={setModalStatistics} />
      {modalStatistics ? (
        <ModalUI_v1
          flag={modalStatistics}
          setFlag={setModalStatistics}
          height={state.hDisplay * 0.95}
        >
          <ScrollView style={styles.messageTextContainer}>
            <Text style={styles.messageText}>{message}</Text>
          </ScrollView>
          {state_diagostik.port_list.map(port => (
            <PortStatisticsItem
              port={port}
              message={message}
              setMessage={setMessage}
            />
          ))}
          <View style={PublicCss.styles.p3} />
        </ModalUI_v1>
      ) : null}
    </View>
  );
});

const styles = StyleSheet.create({
  containerIDClient: {
    width: '100%',
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingLeft: 8,
    paddingRight: 8,
    paddingRight: 3,
    zIndex: 9999,
    alignItems: 'center',
    position: 'relative',
    height: 33,
  },
  messageTextContainer: {
    height: state.hDisplay * 0.05,
  },
  messageText: {
    color: tasksGreen,
  },
});
