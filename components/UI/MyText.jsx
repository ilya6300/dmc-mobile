import React from 'react';
import { Text } from 'react-native';
import { blackBack, whiteBack } from '../../style/var_style';
import async_state from '../service/state/async_state';
import state from '../service/state/state';
import { observer } from 'mobx-react-lite';

export const MyText = observer(props => {
  const adaptiveText = {
    normal: state.wDisplay * 0.049,
    big: 17,
  };
  return (
    <Text
      style={[
        {
          color: !async_state.black_theme ? blackBack : whiteBack,
          fontSize: !async_state.big_font_my_text
            ? adaptiveText.normal
            : adaptiveText.big,
        },
        props.style,
      ]}
      numberOfLines={props.numberOfLines}
      ellipsizeMode={props.ellipsizeMode}
      onPress={props.onPress}
      onPressIn={props.onPressIn}
      onPressOut={props.onPressOut}
    >
      {props.children}
    </Text>
  );
});
