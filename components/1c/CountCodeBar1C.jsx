import { View, Text, Image } from 'react-native';
import { observer } from 'mobx-react-lite';
import { MyText } from '../UI/MyText';
import React from 'react';
import PublicCss from '../../style/PublicCss';
import state_assets from '../service/state/state_assets';
import state_1c from '../service/state/state_1c';

export const CountCodeBar1C = observer(() => {
  if (state_1c.groupList1C === null) return;
  return (
    <View style={PublicCss.styles.btnContainer}>
      {/* <View style={PublicCss.styles.flxRow}>
        <MyText>118</MyText>
        <Image source={state_assets.iconSecuccesse} />
      </View>
      <View style={PublicCss.styles.flxRow}>
        <MyText>12</MyText>
        <Image source={state_assets.iconPendingYellow} />
      </View>
      <View style={PublicCss.styles.flxRow}>
        <MyText>3</MyText>
        <Image source={state_assets.iconDatamatrixYellow} />
      </View> */}
      {state_1c.groupList1C.map(code =>
        code?.list.length !== 0 ? (
          <View style={PublicCss.styles.flxRow}>
            <MyText>{code?.list.length}</MyText>
            <Image source={code.icon} />
          </View>
        ) : (
          <></>
        ),
      )}
    </View>
  );
});
