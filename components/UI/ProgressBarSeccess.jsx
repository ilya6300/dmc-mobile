import {View, Text} from 'react-native';
import React, {useState} from 'react';
import {tasksGreen} from '../../style/var_style';
import state_aggregation from '../service/state/state_aggregation';
import {observer} from 'mobx-react-lite';
import async_state from '../service/state/async_state';

export const ProgressBarSeccess = observer(props => {
  const [cell, setCell] = useState(props.cell);

  return (
    <View
      style={{
        zIndex: 2,
        width: '100%',
        height: 30,
        borderColor: !async_state.black_theme ? '#00000030' : '#d6d6d6c7',
        borderWidth: 1,
        borderStyle: 'solid',
        position: 'relative',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        borderRadius: 4,
        overflow: 'hidden',
      }}>
      <View
        style={{
          width:
            (100 / state_aggregation.aggregationCollection.size) *
              state_aggregation.aggregation_counter +
            '%',
          height: '100%',
          backgroundColor: tasksGreen,
          color: 'white',
          position: 'absolute',
          top: 0,
          left: 0,
          zIndex: 0,
        }}></View>
      {props.children}
    </View>
  );
});
