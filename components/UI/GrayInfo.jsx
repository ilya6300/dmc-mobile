import { StyleSheet, Text } from 'react-native';
import React from 'react';
import async_state from '../service/state/async_state';
import { whiteBack } from '../../style/var_style';
import PublicCss from '../../style/PublicCss';
import state from '../service/state/state';

export const GrayInfo = props => {
  const adaptiveText = {
    normal: state.wDisplay * 0.05,
    big: 17,
  };
  const styles = StyleSheet.create({
    infoText: {
      fontSize: adaptiveText.normal,
      fontWeight: 600,
      letterSpacing: 1.01,
      fontFamily: 'Arial',
    },
  });

  return (
    <Text
      style={[
        PublicCss.styles.backgroundText,
        styles.infoText,
        { color: !async_state.black_theme ? '#575555e8' : whiteBack },
      ]}
    >
      {props.text}
    </Text>
  );
};
