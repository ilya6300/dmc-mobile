import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
} from 'react-native';
import React from 'react';
import {blackBack, whiteBack} from '../../style/var_style';
import state from '../service/state/state';
import async_state from '../service/state/async_state';
import {observer} from 'mobx-react-lite';
import {MyText} from '../UI/MyText';
import PublicCss from '../../style/PublicCss';

export const Menu = observer(({selectMenu, aggregateMenu, setsMenu}) => {
  const collectionMenu =
    async_state.dubug_mode
    ?
    [
      {
        id: 1,
        name: 'Информация по коду',
        event: 'info',
      },

// <<<<<<< HEAD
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
          name: 'Наборы',
          event: 'sets',
        },
        {
          id: 5,
          name: 'Отбраковка',
          event: 'defect',
        },
        {
          id: 6,
          name: 'Повтор печати',
          event: 'printing',
        },
        {
          id: 7,
          name: 'Настройки',
          event: 'setting',
        },
        {
          id: 8,
          name: 'Логирование',
          event: 'debug',
        },
        {
          id: 9,
          name: "Диагностика сети",
          event: "diag_net"
        },
              {
        id: 10,
        name: '1С обмен',
        event: '_1с',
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
          name: 'Наборы',
          event: 'sets',
        },
        {
          id: 5,
          name: 'Отбраковка',
          event: 'defect',
        },
        {
          id: 6,
          name: 'Повтор печати',
          event: 'printing',
        },
        {
          id: 7,
          name: 'Настройки',
          event: 'setting',
        },
        
        {
          id: 8,
          name: "Диагностика сети",
          event: "diag_net"
        },
              {
        id: 9,
        name: '1С обмен',
        event: '_1с',
      },
      ];
// =======
//       {
//         id: 2,
//         name: 'Сериализация',
//         event: 'tasks',
//       },
//       {
//         id: 3,
//         name: 'Агрегация',
//         event: 'agregation',
//       },
//       {
//         id: 4,
//         name: 'Наборы',
//         event: 'sets',
//       },
//       {
//         id: 5,
//         name: 'Отбраковка',
//         event: 'defect',
//       },
//       {
//         id: 6,
//         name: 'Повтор печати',
//         event: 'printing',
//       },
//       {
//         id: 7,
//         name: 'Настройки',
//         event: 'setting',
//       },
//       {
//         id: 8,
//         name: 'Логирование',
//         event: 'debug',
//       },
//       {
//         id: 9,
//         name: '1С обмен',
//         event: '_1с',
//       },
//     ];
// >>>>>>> upgrade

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

  const collectionMenuSets = [
    {
      id: 1,
      name: 'Сбор набора',
      event: 'setsNew',
    },
    {
      id: 2,
      name: 'Проверка набора',
      event: 'setsCheck',
    },
    {
      id: 3,
      name: 'Выйти из наборов',
      event: 'setsExit',
    },
  ];

  return (
    <ScrollView
      style={[
        styles.containerMenu,
        {backgroundColor: !async_state.black_theme ? whiteBack : blackBack},
      ]}>
      {aggregateMenu
        ? collectionMenuAggregation.map(c => (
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
        : setsMenu
        ? collectionMenuSets.map(c => (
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
        : collectionMenu.map(c =>
            (async_state.dubug_mode && c.event === 'debug') ||
            (async_state._1с && c.event === '_1с') ||
            (c.event !== 'debug' && c.event !== '_1с') ? (
              <TouchableOpacity key={c.id} onPress={() => selectMenu(c)}>
                <Text
                  style={[
                    styles.itemMenu,
                    {color: !async_state.black_theme ? blackBack : whiteBack},
                  ]}>
                  {c.name}
                </Text>
              </TouchableOpacity>
            ) : (
              <></>
            ),
          )}
    </ScrollView>
  );
});

const styles = StyleSheet.create({
  containerMenu: {
    zIndex: 99,
    // paddingTop: 20,
    paddingLeft: 15,
    paddingRight: 20,
    // paddingBottom: -80,
    // gap: 14,
    width: state.wDisplay,
    height: state.hDisplay * 1,
    // position: "absolute",
    // top: 0,
    // left: 0,
    // bottom: 20
    // right: 15,
  },
  itemMenu: {
    marginBottom: 12,
    // fontSize: state.hDisplay * 0.046,
    fontSize: 24,
  },
  aggr_container: {
    gap: 18,
  },
});
