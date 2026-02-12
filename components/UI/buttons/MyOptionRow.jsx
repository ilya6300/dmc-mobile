import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import React from 'react';
import { mastBlue65 } from '../../../style/var_style';
import PublicCss from '../../../style/PublicCss';
import { MyTextColorStatic } from '../MyTextColorStatic';

export const MyOptionRow = props => {
  return (
    <TouchableOpacity style={styles.containerOpacity} onPress={props.onPress}>
      <MyTextColorStatic style={styles.text}>{props.value}</MyTextColorStatic>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  containerOpacity: {
    backgroundColor: mastBlue65,
    padding: 8,
    borderRadius: 3,
    marginBottom: 2,
  },
  text: {
    color: 'white',
  },
});
