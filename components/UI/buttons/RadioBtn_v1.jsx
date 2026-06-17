import { Pressable, Switch } from 'react-native';
import React from 'react';
import { MyText } from '../MyText';
import { observer } from 'mobx-react-lite';
import { mastBlue } from '../../../style/var_style';
import async_state from '../../service/state/async_state';
import PublicCss from '../../../style/PublicCss';
import { SwitchBtn } from './SwitchBtn';

export const RadioBtn_v1 = observer(props => {
  return (
    <Pressable
      style={[
        PublicCss.styles.btnContainer_sb,
        PublicCss.styles.p1,
        { fontSize: 18 },
      ]}
    >
      <MyText
        style={{
          color: props.active
            ? mastBlue
            : async_state.black_theme
            ? 'white'
            : 'black',
          fontSize: 18,
        }}
      >
        {props.value}
      </MyText>
      <SwitchBtn onValueChange={props.onValueChange} active={props.active} />
    </Pressable>
  );
});
