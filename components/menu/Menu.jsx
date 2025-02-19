import {View, Text, StyleSheet, TouchableOpacity} from 'react-native';
import React from 'react';
import {blackBack, whiteBack} from '../../style/var_style';
import state from '../service/state/state';
import async_state from '../service/state/async_state';
import {observer} from 'mobx-react-lite';

export const Menu = observer(({selectMenu, aggregateMenu}) => {
  const collectionMenu = async_state.dubug_mode
    ? [
        {
          id: 1,
          name: 'Информация по коду',
          event: 'info',
        },

        {
          id: 2,
          name: 'Сериализация',
          event: 'tasks',
        },
        {
          id: 3,
          name: 'Агрегация',
          event: 'agregation',
        },
        {
          id: 4,
          name: 'Отбраковка',
          event: 'defect',
        },
        {
          id: 5,
          name: 'Повтор печати',
          event: 'printing',
        },
        {
          id: 6,
          name: 'Настройки',
          event: 'setting',
        },
        {
          id: 7,
          name: 'Логирование',
          event: 'debug',
        },
      ]
    : [
        {
          id: 1,
          name: 'Информация по коду',
          event: 'info',
        },

        {
          id: 2,
          name: 'Сериализация',
          event: 'tasks',
        },
        {
          id: 3,
          name: 'Агрегация',
          event: 'agregation',
        },
        {
          id: 4,
          name: 'Отбраковка',
          event: 'defect',
        },
        {
          id: 5,
          name: 'Повтор печати',
          event: 'printing',
        },
        {
          id: 6,
          name: 'Настройки',
          event: 'setting',
        },
      ];

  const collectionMenuAggregation = [
    {
      id: 1,
      name: 'Сбор агрегата',
      event: 'agregationNew',
    },
    {
      id: 2,
      name: 'Изменение агрегата',
      event: 'agregationPatch',
    },
    {
      id: 3,
      name: 'Проверка агрегата',
      event: 'agregationCheck',
    },
    {
      id: 4,
      name: 'Быстрое изменение',
      event: 'agregationCheckSpeed',
    },
    {
      id: 5,
      name: 'Выйти из агрегации',
      event: 'agregationExit',
    },
  ];

  return (
    <View
      style={[
        styles.containerMenu,
        {backgroundColor: !async_state.black_theme ? whiteBack : blackBack},
      ]}>
      {!aggregateMenu
        ? collectionMenu.map(c => (
            <TouchableOpacity key={c.id} onPress={() => selectMenu(c)}>
              <Text
                style={[
                  styles.itemMenu,
                  {color: !async_state.black_theme ? blackBack : whiteBack},
                ]}>
                {c.name}
              </Text>
            </TouchableOpacity>
          ))
        : collectionMenuAggregation.map(c => (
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
  aggr_container: {
    gap: 18,
  },
});
