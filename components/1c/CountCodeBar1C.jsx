import { View, Text, Image, Pressable } from 'react-native';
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
      {state_1c.groupList1C.map(code =>
        code?.list.length !== 0 ? (
          <Pressable
            key={code.name}
            style={PublicCss.styles.flxRow}
            onPress={() => state_1c.updateActiveGroupList1C(code.name)}
          >
            <MyText style={{ fontSize: 20 }}>{code?.list.length}</MyText>
            <Image source={code.icon} />
          </Pressable>
        ) : (
          <Pressable
            key={code.name}
            style={PublicCss.styles.flxRow}
            onPress={null}
          >
            <MyText style={{ fontSize: 20 }}>0</MyText>
            <Image source={code.icon} />
          </Pressable>
        ),
      )}
    </View>
  );
});
