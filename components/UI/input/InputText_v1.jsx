import { View, Text, BackHandler, TextInput, StyleSheet } from 'react-native';
import React from 'react';
import { mastBlue } from '../../../style/var_style';
import async_state from '../../service/state/async_state';
import { observer } from 'mobx-react-lite';

export const InputText_v1 = observer(props => {
  const styles = StyleSheet.create({
    myInput: {
      margin: 5,
      backgroundColor: async_state.black_theme ? '#545455' : 'white',
      height: 30,
      borderBottomWidth: 2,
      borderColor: mastBlue,
      borderRadius: 6,
      padding: 0,
      paddingLeft: 5,
    },
  });
  return (
    <TextInput
      style={styles.myInput}
      defaultValue={props.defaultValue}
      onChangeText={props.onChangeText}
      placeholder={props.placeholder}
      placeholderTextColor={async_state.black_theme ? '#A0A0A0' : '#888888'}
    />
  );
});
