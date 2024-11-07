import {StyleSheet, ScrollView} from 'react-native';
import React from 'react';
import {ItemCheckDm} from './ItemCheckDm';
import {observer} from 'mobx-react-lite';
import state_aggregation from '../service/state/state_aggregation';
import state from '../service/state/state';

export const ListChecAgrDm = observer(() => {
  return (
    <ScrollView style={styles.containerListAgregate}>
      {state_aggregation.aggregationCollection.group.map(agrdm => (
        <ItemCheckDm agrdm={agrdm} key={agrdm.dm} />
      ))}
    </ScrollView>
  );
});

const styles = StyleSheet.create({
  containerListAgregate: {
    width: '100%',
    height: state.hDisplay / 1.8,
    marginBottom: 10,
  },
});
