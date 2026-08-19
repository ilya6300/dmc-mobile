import { View } from 'react-native';
import React from 'react';
import { tasksGreen } from '../../style/var_style';
import state_aggregation from '../service/state/state_aggregation';
import { observer } from 'mobx-react-lite';
import async_state from '../service/state/async_state';
import state_sets from '../service/state/state_sets';

export const ProgressBarSeccess = observer(props => {
  const calcUnits = () => {
    // if (state_sets.type_sets === 'patch') {
    //   return state_aggregation.aggregationCollection.group.length;
    // }
    if (state_aggregation.type_aggretion !== 'check') {
      const unitCollection =
        state_aggregation.aggregationCollection.group.filter(
          dm => !dm.check || dm.new,
        );
      return unitCollection.length;
    } else {
      const unitCollection =
        state_aggregation.aggregationCollection.group.filter(dm => dm.check);
      return unitCollection.length;
    }
  };

  return (
    <View
      style={{
        zIndex: 2,
        width: '100%',
        height: 32,
        borderColor: !async_state.black_theme ? '#00000030' : '#d6d6d6c7',
        borderWidth: 1,
        borderStyle: 'solid',
        position: 'relative',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        borderRadius: 4,
      }}
    >
      <View
        style={{
          width:
            !async_state.mode_scan_unit ||
            (async_state.mode_scan_unit &&
              state_aggregation.type_aggretion !== 'patch' &&
              // state_sets.type_sets !== 'patch' &&
              state_aggregation.type_aggretion !== 'speed' &&
              state_aggregation.type_aggretion !== 'check')
              ? (100 / props.size) * props.counter + '%'
              : state_aggregation.type_aggretion === 'check'
              ? (100 / props.counter) * calcUnits() + '%'
              : (100 / props.size) * calcUnits() + '%',
          height: '100%',
          backgroundColor: tasksGreen,
          color: 'white',
          position: 'absolute',
          top: 0,
          left: 0,
          zIndex: 0,
        }}
      ></View>
      {props.children}
    </View>
  );
});
