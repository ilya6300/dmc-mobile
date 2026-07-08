import { View, Text, BackHandler, TextInput, StyleSheet } from 'react-native';
import React from 'react';
import { mastBlue } from '../../../style/var_style';

export const InputText_v1 = props => {
  return (
    <TextInput
      style={styles.myInput}
      defaultValue={props.defaultValue}
      onChangeText={props.onChangeText}
      placeholder={props.placeholder}
    />
  );
};

const styles = StyleSheet.create({
  myInput: {
    margin: 5,
    backgroundColor: '#545455',
    height: 30,
    borderBottomWidth: 2,
    borderColor: mastBlue,
    borderRadius: 6,
    padding: 0,
    paddingLeft: 5,
  },
});
