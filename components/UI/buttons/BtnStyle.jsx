import { View, Button } from 'react-native';
import React from 'react';
import { normalizeElementColor } from '../../../style/var_style';
import async_state from '../../service/state/async_state';
import { observer } from 'mobx-react-lite';

export const BtnStyle = observer(props => {
  const accentColor = normalizeElementColor(async_state.element_color);
  return (
    <View style={props.style}>
      <Button
        color={props.color || accentColor}
        title={props.title}
        onPress={props.onPress}
        disabled={props.disabled}
      />
    </View>
  );
});
