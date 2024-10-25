import {StyleSheet, Text} from 'react-native';
import React from 'react';
import async_state from '../service/state/async_state';
import {blackBack, whiteBack} from '../../style/var_style';

export const GrayInfo = props => {
  return (
    <Text
      style={[
        styles.infoText,
        {color: !async_state.black_theme ? blackBack : whiteBack},
      ]}>
      {props.text}
    </Text>
  );
};

const styles = StyleSheet.create({
  infoText: {
    fontSize: 20,
  },
});
