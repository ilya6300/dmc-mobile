import {StyleSheet, ScrollView} from 'react-native';
import React from 'react';
import {ItemCheckDm} from './ItemCheckDm';
import {observer} from 'mobx-react-lite';
import state_aggregation from '../service/state/state_aggregation';
import state from '../service/state/state';

export const ListSetsDm = observer(props => {
  return (
    <ScrollView style={[styles.containerListAgregate, {height: props.height}]}>
      {props.data.map(agrdm => (
        <ItemCheckDm agrdm={agrdm} key={agrdm.dm} />
      ))}
    </ScrollView>
  );
});

const styles = StyleSheet.create({
  containerListAgregate: {
    width: '100%',
    marginBottom: 10,
  },
});
