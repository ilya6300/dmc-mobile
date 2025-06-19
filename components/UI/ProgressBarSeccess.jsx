import {View} from 'react-native';
import React from 'react';
import {tasksGreen} from '../../style/var_style';
import state_aggregation from '../service/state/state_aggregation';
import {observer} from 'mobx-react-lite';
import async_state from '../service/state/async_state';

export const ProgressBarSeccess = observer(props => {
  console.log(
    'aggregationCollection.group',
    state_aggregation.aggregationCollection.group,
  );
  const calcUnits = () => {
    if (state_aggregation.type_aggretion !== 'check') {
      const unitCollection =
        state_aggregation.aggregationCollection.group.filter(
          dm => !dm.check || dm.new,
        );
      console.log('unitCollection', unitCollection);
      return unitCollection.length;
    } else {
      const unitCollection =
        state_aggregation.aggregationCollection.group.filter(
          dm => dm.check,
        );
      console.log('unitCollection', unitCollection);
      return unitCollection.length;
    }
  };

  return (
    <View
      style={{
        zIndex: 2,
        width: '100% !important',
        height: 30,
        borderColor: !async_state.black_theme ? '#00000030' : '#d6d6d6c7',
        borderWidth: 1,
        borderStyle: 'solid',
        position: 'relative',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        borderRadius: 4,
      }}>
      <View
        style={{
          width:
            !async_state.mode_scan_unit ||
            (async_state.mode_scan_unit &&
              state_aggregation.type_aggretion !== 'patch' &&
              state_aggregation.type_aggretion !== 'speed' &&
              state_aggregation.type_aggretion !== 'check')
              ? (100 / props.size) * props.counter + '%'
              : (100 / props.size) * calcUnits() + '%',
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
