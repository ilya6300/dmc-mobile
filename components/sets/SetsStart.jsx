import React, {useLayoutEffect} from 'react';
import {StyleSheet, Text, View} from 'react-native';
import async_state from '../service/state/async_state';
import state_sets from '../service/state/state_sets';
import {observer} from 'mobx-react-lite';

export const SetsStart = observer(({setHeaderVisible, setLocation}) => {
  useLayoutEffect(() => {
    if (state_sets.type_aggretion === 'new') {
      setLocation('Сбор агрегата');
    }
    if (state_sets.type_aggretion === 'patch') {
      setLocation('Изменить агрегат');
    }
  }, []);

  return (
    <View style={styles.containerAgregation}>
      {state_sets.type_sets === 'new' ? (
        <Text style={styles.infoText}>
          Отсканируйте код, для начала сбора набора
        </Text>
      ) : (
        <Text style={styles.infoText}>
          Отсканируйте код набора, чтобы проверить этот набор
        </Text>
      )}
    </View>
  );
});

const styles = StyleSheet.create({
  containerAgregation: {
    flex: 1,
    height: '100%',
    alignItems: 'center',
    gap: 10,
  },
  containerScaner: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  infoText: {
    color: 'white',
    backgroundColor: async_state.scan_camera ? '#00000030' : 'none',
    padding: 5,
    borderRadius: 8,
    fontSize: 22,
    marginTop: 25,
  },
});
