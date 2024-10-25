import {Text, StyleSheet} from 'react-native';
import React from 'react';

export const ItemCheckDm = props => {
  return (
    <Text
      style={
        !props.agrdm.check
          ? styles.containerItemAgrDm
          : styles.containerItemAgrDmCheck
      }>
      {props.agrdm.dm}
    </Text>
  );
};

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
});
