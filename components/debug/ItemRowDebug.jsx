import {View, Text, StyleSheet} from 'react-native';
import React from 'react';
import {my_lite_grey} from '../../style/var_style';
import state from '../service/state/state';
import {MyText} from '../UI/MyText';

export const ItemRowDebug = props => {
  return (
    <View style={styles.rowContainer}>
      <MyText style={styles.clsName}>{props.d.name}</MyText>
      <MyText style={[styles.clsMsg, {color: props.d.color}]}>
        {props.d.message}
      </MyText>
      <MyText style={styles.clsDate}>{props.d.date}</MyText>
    </View>
  );
};
const styles = StyleSheet.create({
  rowContainer: {
    flexDirection: 'row',
    borderColor: my_lite_grey,
    borderWidth: 1,
    borderStyle: 'solid',
    width: state.wDisplay,
    padding: 2,
    paddingLeft: 5,
    paddingRight: 5,
    marginBottom: 2,
  },
  clsName: {
    width: '40%',
  },
  clsMsg: {
    width: '40%',
    textAlign: 'right',
  },
  clsDate: {
    width: '20%',
    textAlign: 'right',
  },
});
