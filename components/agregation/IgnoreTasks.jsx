import {View, Text, StyleSheet, Switch, TouchableOpacity} from 'react-native';
import React, {useState} from 'react';
import {MyText} from '../UI/MyText';
import state_aggregation from '../service/state/state_aggregation';
import {observer} from 'mobx-react';

const IgnoreTasks = observer(({setModalTadkCkeckFlag}) => {
  const toggleSwitch = () => {
    state_aggregation.setParameters(
      'ignor_tasks',
      !state_aggregation.ignor_tasks,
    );
  };
  return (
    <TouchableOpacity onPress={toggleSwitch} style={[styles.containerSwitch]}>
      <MyText style={[styles.textSwift]}>
        Игнорировать проверку на задание
      </MyText>
      <Switch
        thumbColor={state_aggregation.ignor_tasks ? '#2196f3' : '#f4f3f4'}
        trackColor={state_aggregation.ignor_tasks ? '#767577' : '#81b0ff'}
        onValueChange={toggleSwitch}
        value={state_aggregation.ignor_tasks}
      />
    </TouchableOpacity>
  );
});

export default IgnoreTasks;

const styles = StyleSheet.create({
  containerSwitch: {
    width: '100%',
    height: 60,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  textSwift: {
    fontSize: 15,
    width: '80%',
  },
});
