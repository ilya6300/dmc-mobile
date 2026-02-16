import { View, Text, StyleSheet } from 'react-native';
import React from 'react';
import { MyText } from '../MyText';
import { mastBlue } from '../../../style/var_style';

export const DescriptionInfo = props => {
  return (
    <View style={styles.DescriptionInfoContainer}>
      <MyText>{props.title}:</MyText>
      {props.children}
    </View>
  );
};

const styles = StyleSheet.create({
  DescriptionInfoContainer: {
    borderLeftWidth: 2,
    borderStyle: 'solid',
    borderColor: mastBlue,
    marginTop: 6,
  },
});
