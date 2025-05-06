import React, {useEffect, useLayoutEffect, useState} from 'react';
import {StyleSheet, Text, View} from 'react-native';
import async_state from '../service/state/async_state';
import state_sets from '../service/state/state_sets';
import {observer} from 'mobx-react-lite';
import apiRequest from '../service/api/api.request';
import ListSets from './ListSets';
import SetNew from './SetNew';

export const SetsStart = observer(({setHeaderVisible, setLocation}) => {
  const [newSet, setNewSet] = useState(false);

  useLayoutEffect(() => {
    if (state_sets.type_aggretion === 'new') {
      setLocation('Сбор агрегата');
    }
    if (state_sets.type_aggretion === 'check') {
      setLocation('Изменить агрегат');
    }
  }, []);

  const assemblySet = async e => {
    console.log('assemblySet', JSON.stringify(e));
    await state_sets.assemblyStructure(e);
    setNewSet(true);
  };

  if (!newSet) {
    return (
      <View style={styles.containerAgregation}>
        {state_sets.type_sets === 'new' ? (
          <ListSets assemblySet={assemblySet} />
        ) : (
          <Text style={styles.infoText}>
            Отсканируйте код набора, чтобы проверить этот набор
          </Text>
        )}
      </View>
    );
  }
  if (newSet) {
    return <SetNew setNewSet={setNewSet} />;
  }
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
