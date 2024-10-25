import {View, Text, StyleSheet} from 'react-native';
import React, {useEffect} from 'react';
import {mastYellow} from '../../style/var_style';
import state from '../service/state/state';
import {observer} from 'mobx-react-lite';

export const ModalserverPing = observer(() => {
  useEffect(() => {
    state.animationLoadingLineBorder();
  }, []);
  return (
    <View style={styles.containerServerPing}>
      <Text style={styles.textServerPing}>
        Идёт запрос на сервер, подождите...
      </Text>
      <View
        style={{
          backgroundColor: mastYellow,
          height: 3,
          width: `${state.loading_border_server_ping}%`,
        }}></View>
    </View>
  );
});

const styles = StyleSheet.create({
  containerServerPing: {
    position: 'absolute',
    bottom: 40,
    backgroundColor: '#000000d6',
    width: '100%',
    padding: 5,
    zIndex: 999,
    borderRadius: 4,
  },
  textServerPing: {
    color: mastYellow,
  },
});
