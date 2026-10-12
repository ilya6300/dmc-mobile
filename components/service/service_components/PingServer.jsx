import { View, StyleSheet, TouchableOpacity, Text } from 'react-native';
import React from 'react';
import { observer } from 'mobx-react-lite';
import state_diagostik from '../state/state_diagostik';

export const PingServer = observer(({ setModalStatistics }) => {
  return (
    <View style={styles.onlineContainer}>
      <View style={styles.portWrapper}>
        <TouchableOpacity
          onPress={() => setModalStatistics(true)}
          style={styles.indicatorAllContainer}
        >
          {state_diagostik.port_list?.map(port => (
            <Text
              style={[{ backgroundColor: port.color }, styles.tileIndicator]}
            >
              {Number(port.port) === 8025
                ? port.port
                : String(port.port).slice(2)}
            </Text>
          ))}
        </TouchableOpacity>
      </View>
    </View>
  );
});

const styles = StyleSheet.create({
  onlineContainer: {
    display: 'flex',
    flexDirection: 'row',
    alignItems: 'center',
  },
  indicatorAllContainer: {
    display: 'flex',
    flexDirection: 'row',
    gap: 0,
    borderRadius: 6,
    borderWidth: 1,
    overflow: 'hidden',
    borderColor: '#fff0',
    gap: 1,
  },
  tileIndicator: {
    width: 'auto',
    textAlign: 'center',
    color: '#d2d2d2',
    paddingTop: 3,
    paddingBottom: 3,
    paddingLeft: 5,
    paddingRight: 5,
    marginRight: 0.1,
  },
  portWrapper: {
    alignItems: 'center',
    flexDirection: 'row',
  },
});
