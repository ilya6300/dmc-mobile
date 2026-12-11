import { Switch } from 'react-native';
import React from 'react';
import { normalizeElementColor } from '../../../style/var_style';
import async_state from '../../service/state/async_state';
import { observer } from 'mobx-react-lite';

export const SwitchBtn = observer((props) => {
  const accentColor = normalizeElementColor(async_state.element_color);
  return (
    <Switch
      thumbColor={props.active ? accentColor : '#dadbdb'}
      trackColor={{ true: '#545455', false: '#545455' }}
      onValueChange={props.onValueChange}
      value={props.active}
      disabled={props.disabled}
    />
  );
});
