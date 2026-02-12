import {View, Text, Pressable, StyleSheet, Button} from 'react-native';
import React, {useState} from 'react';
import ListVersion from './ListVersion';
import {MyText} from '../UI/MyText';
import PublicCss from '../../style/PublicCss';
import state from '../service/state/state';
import SubMenuSetting from '../setting/SubMenuSetting';
import state_version from '../service/state/state_version';

const Version = ({setListVisible, listVivible}) => {
  return (
    <View style={[PublicCss.styles.hd65, {width: state.wDisplay * 0.9}]}>
      {/* <Pressable onPress={() => setListVisible(!listVivible)}>
        <Text style={styles.subMenu}>О версиях</Text>
      </Pressable>
      <Pressable style={[PublicCss.styles.btnContainer_sb, styles.mb]}>
        <MyText>Версия приложения:</MyText>

        <MyText>{state_version.version_app}</MyText>
      </Pressable> */}
      <Button title="Назад" onPress={() => setListVisible(!listVivible)} />
      <ListVersion />
    </View>
  );
};

const styles = StyleSheet.create({
  subMenu: {
    color: '#625e5ee0',
    fontSize: 16,
    textAlign: 'center',
    width: '100%',
    marginBottom: 5,
  },
  mb: {marginBottom: 25},
});

export default Version;
