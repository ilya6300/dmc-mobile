import {Text, StyleSheet} from 'react-native';
import React from 'react';
import {observer} from 'mobx-react-lite';
import {error} from '../../style/var_style';
import async_state from '../service/state/async_state';
import state_aggregation from '../service/state/state_aggregation';

export const ItemCheckDm = observer(props => {
  return (
    <Text
      style={
        !props.agrdm.check
          ? styles.containerItemAgrDm
          : !async_state.mode_scan_unit && props.agrdm.check
          ? styles.containerItemAgrDmCheck
          : async_state.mode_scan_unit &&
            props.agrdm.check &&
            !props.agrdm.new &&
            state_aggregation.type_aggretion === 'patch'
          ? styles.containerItemAgrDmErrorColor
          : styles.containerItemAgrDmCheck
      }>
      {props.agrdm.dm}
    </Text>
  );
});

const styles = StyleSheet.create({
  containerItemAgrDm: {
    backgroundColor: '#0000004f',
    borderColor: '#b8b8b8d1',
    borderWidth: 1,
    marginBottom: 2,
    paddingTop: 5,
    paddingBottom: 5,
    paddingLeft: 4,
    borderRadius: 3,
    color: 'white',
  },
  containerItemAgrDmCheck: {
    backgroundColor: '#28ad0d96',
    borderColor: '#28ad0d96',

    borderWidth: 1,
    marginBottom: 2,
    paddingTop: 5,
    paddingBottom: 5,
    paddingLeft: 4,
    borderRadius: 3,
    color: 'white',
  },
  containerItemAgrDmErrorColor: {
    backgroundColor: '#df2727e0',
    borderColor: error,
    borderWidth: 1,
    marginBottom: 2,
    paddingTop: 5,
    paddingBottom: 5,
    paddingLeft: 4,
    borderRadius: 3,
    color: 'white',
  },
});
