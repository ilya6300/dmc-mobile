import {
  View,
  Text,
  ScrollView,
  Image,
  StyleSheet,
  Pressable,
} from 'react-native';
import { observer } from 'mobx-react-lite';
import React from 'react';
import { ItemGroupCode } from './ItemGroupCode';
import state_1c from '../service/state/state_1c';
import PublicCss from '../../style/PublicCss';
import { mastBlue, mastBlue65 } from '../../style/var_style';
import state from '../service/state/state';
import { MyText } from '../UI/MyText';
import { BackHandlerComponent } from '../UI/BackHandlerComponent';

export const ListGroupCode = observer(() => {
  return (
    <View>
      <BackHandlerComponent />
      <View style={[PublicCss.styles.btnContainer, PublicCss.styles.mb10]}>
        <Pressable
          style={styles.containerBtnBack}
          onPress={state_1c.resetActiveFlag}
        >
          <Text>Назад</Text>
        </Pressable>
        {state_1c.groupList1C.map(g => (
          <Pressable
            onPress={() => state_1c.updateActiveGroupList1C(g.name)}
            key={g.name}
            style={[
              styles.headerCell,
              {
                borderWidth: g.active ? 1 : 0,
              },
            ]}
          >
            <MyText style={{ fontSize: 20 }}>{g?.list.length}</MyText>
            <Image source={g.icon} />
          </Pressable>
        ))}
      </View>
      <ScrollView>
        {state_1c.groupList1C
          .find(group => group.active && group.list.length !== 0)
          ?.list.map(code => (
            <ItemGroupCode key={code.code} code={code} />
          ))}
      </ScrollView>
    </View>
  );
});
const styles = StyleSheet.create({
  containerBtnBack: {
    alignItems: 'center',
    justifyContent: 'center',
    color: mastBlue,
  },
  headerCell: {
    width: state.wDisplay / 5.5,
    alignItems: 'center',
    borderRadius: 4,
    borderStyle: 'solid',
    borderWidth: 1,
    borderColor: mastBlue,
  },
});
