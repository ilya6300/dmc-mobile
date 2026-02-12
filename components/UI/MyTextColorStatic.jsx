import { View, Text } from 'react-native';
import React from 'react';
import async_state from '../service/state/async_state';

export const MyTextColorStatic = props => {
  return (
    <Text
      style={[
        {
          fontSize: !async_state.big_font_my_text ? 15 : 17,
        },
        props.style,
      ]}
      onPress={props.onPress}
      onPressIn={props.onPressIn}
      onPressOut={props.onPressOut}
    >
      {props.children}
    </Text>
  );
};
