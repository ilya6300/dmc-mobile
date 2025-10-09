import {Text} from 'react-native';
import React from 'react';
import async_state from '../service/state/async_state';
import {blackBack, whiteBack} from '../../style/var_style';

export const MyText = props => {
  return (
    <Text
      style={[
        {
          color: !async_state.black_theme ? blackBack : whiteBack,
          fontSize: !async_state.big_font_my_text ? 14 : 17,
        },
        props.style,
      ]}
      onPress={props.onPress}
      onPressIn={props.onPressIn}
      onPressOut={props.onPressOut}>
      {props.children}
    </Text>
  );
};
