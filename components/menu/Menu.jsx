import {View, Text, StyleSheet, TouchableOpacity} from 'react-native';
import React from 'react';
import {blackBack, whiteBack} from '../../style/var_style';
import state from '../service/state/state';
import async_state from '../service/state/async_state';
import {observer} from 'mobx-react-lite';

export const Menu = observer(({selectMenu}) => {
  const collectionMenu = [
    {
      id: 1,
      name: 'Информация по коду',
      event: 'info',
    },
    {
      id: 2,
      name: 'Настройки',
      event: 'setting',
    },
    {
      id: 3,
      name: 'Сериализация',
      event: 'tasks',
    },
    {
      id: 4,
      name: 'Агрегация',
      event: 'agregation',
    },
  ];

  return (
    <View
      style={[
        styles.containerMenu,
        {backgroundColor: !async_state.black_theme ? whiteBack : blackBack},
      ]}>
      {collectionMenu.map(c => (
        <TouchableOpacity key={c.id} onPress={() => selectMenu(c)}>
          <Text
            style={[
              styles.itemMenu,
              {color: !async_state.black_theme ? blackBack : whiteBack},
            ]}>
            {c.name}
          </Text>
        </TouchableOpacity>
      ))}
    </View>
  );
});

const styles = StyleSheet.create({
  containerMenu: {
    zIndex: 99,
    paddingTop: 20,
    paddingLeft: 10,
    gap: 18,
    width: state.wDisplay,
    height: '101%',
    position: 'absolute',
    top: 0,
    left: 0,
  },
  itemMenu: {
    fontSize: 24,
  },
});
