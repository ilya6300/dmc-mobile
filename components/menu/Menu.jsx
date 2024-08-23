import {View, Text, StyleSheet, TouchableOpacity} from 'react-native';
import React from 'react';
import {blackBack, whiteBack} from '../../style/var_style';

export const Menu = ({selectMenu, blackTheme}) => {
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
      name: 'Сканирование',
      event: 'tasks',
    },
  ];

  return (
    <View
      style={
        !blackTheme
          ? styles.containerMenuWhiteTheme
          : styles.containerMenuBlackTheme
      }>
      {collectionMenu.map(c => (
        <TouchableOpacity key={c.id} onPress={() => selectMenu(c)}>
          <Text
            style={
              !blackTheme
                ? styles.itemMenuWhiteTheme
                : styles.itemMenuBlackTheme
            }>
            {c.name}
          </Text>
        </TouchableOpacity>
      ))}
    </View>
  );
};

const styles = StyleSheet.create({
  containerMenuWhiteTheme: {
    backgroundColor: whiteBack,
    paddingTop: 30,
    gap: 18,
    width: '100%',
    height: '101%',
    position: 'absolute',
  },
  containerMenuBlackTheme: {
    backgroundColor: blackBack,
    paddingTop: 30,
    gap: 18,
    width: '105%',
    height: '105%',
    position: 'absolute',
  },
  itemMenuWhiteTheme: {
    fontSize: 24,
    color: blackBack,
  },
  itemMenuBlackTheme: {
    fontSize: 24,
    color: whiteBack,
  },
});
