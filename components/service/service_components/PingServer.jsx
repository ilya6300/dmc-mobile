import {View, Text, StyleSheet} from 'react-native';
import React, {useEffect} from 'react';
import apiRequest from '../api/api.request';
import state from '../state/state';
import {MyText} from '../../UI/MyText';
import {observer} from 'mobx-react-lite';

export const PingServer = observer(() => {
  const pingServer = async () => {
    await apiRequest.testServer();
  };

  useEffect(() => {
    pingServer();
  }, []);

  return (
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
  );
});

const styles = StyleSheet.create({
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

// let intervalUpdateMeteo;
// useEffect(() => {
//   intervalUpdateMeteo = null;
//   intervalUpdateMeteo = setInterval(() => {
//     meteoFuncion();
//   }, 450000);
//   return () => clearInterval(intervalUpdateMeteo);
// }, [pet]);
// useEffect(() => {
//   meteoFuncion();
// }, []);
