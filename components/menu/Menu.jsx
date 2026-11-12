import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
} from 'react-native';
import React from 'react';
import { blackBack, my_lite_grey, whiteBack } from '../../style/var_style';
import state from '../service/state/state';
import async_state from '../service/state/async_state';
import state_write_off from '../service/state/state_write_off';
import { observer } from 'mobx-react-lite';
import routing from '../service/routing/routing';

export const Menu = observer(({ selectMenu, aggregateMenu, setsMenu }) => {
  const collectionMenu = async_state.debug_mode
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
          name: 'Наборы',
          event: 'sets',
        },
        {
          id: 5,
          name: 'Отбраковка',
          event: 'defect',
        },
        {
          id: 11,
          name: 'Обработка брака',
          event: 'rejectProcess',
        },
        {
          id: 6,
          name: 'Повтор печати',
          event: 'printing',
        },
        {
          id: 7,
          name: 'Печать вложений',
          event: 'attachments',
        },
        {
          id: 8,
          name: 'Настройки',
          event: 'setting',
        },
        {
          id: 18,
          name: 'Логирование',
          event: 'debug',
        },
        {
          id: 9,
          name: 'Диагностика сети',
          event: 'diag_net',
        },
        {
          id: 10,
          name: 'Списание',
          event: 'write_off',
        },
        // {
        //   id: 19,
        //   name: '1С обмен',
        //   event: '_1с',
        // },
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
          id: 11,
          name: 'Обработка брака',
          event: 'rejectProcess',
        },
        {
          id: 6,
          name: 'Повтор печати',
          event: 'printing',
        },
        {
          id: 7,
          name: 'Печать вложений',
          event: 'attachments',
        },
        {
          id: 8,
          name: 'Настройки',
          event: 'setting',
        },

        {
          id: 9,
          name: 'Диагностика сети',
          event: 'diag_net',
        },
        {
          id: 10,
          name: 'Списание',
          event: 'write_off',
        },
        // {
        //   id: 19,
        //   name: '1С обмен',
        //   event: '_1с',
        // },
      ];

  const collectionMenuAggregation = [
    {
      id: 1,
      name: 'Сбор агрегата',
      event: 'agregationNew',
    },
    {
      id: 4,
      name: 'Быстрое изменение',
      event: 'agregationCheckSpeed',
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
      id: 6,
      name: 'Проверка вложений',
      event: 'agregationAttach',
    },
    {
      id: 7,
      name: 'Поиск агрегата',
      event: 'agregationSearch',
    },
    {
      id: 5,
      name: 'Выйти из агрегации',
      event: 'agregationExit',
    },
  ];

  const menuHasDeviceLicense = c =>
    routing.pages.find(
      page =>
        (page.path === c.event &&
          state.subscriptionType >= page.subscription) ||
        ('agregation' === c.event && state.subscriptionType >= 1) ||
        ('sets' === c.event && state.subscriptionType >= 1),
    );

  const menuHasCompanySubscription = c => {
    const page = routing.pages.find(p => p.path === c.event);
    if (!page?.subscriptionCompany) {
      return true;
    }
    return state.subscriptionCompany?.is_valid === true;
  };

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
      id: 11,
      name: 'Изменение набора',
      event: 'setsPatch',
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
        { backgroundColor: !async_state.black_theme ? whiteBack : blackBack },
        styles.containerMenu,
      ]}
    >
      {aggregateMenu
        ? collectionMenuAggregation.map(c => (
            <TouchableOpacity key={c.id} onPress={() => selectMenu(c)}>
              <Text
                style={[
                  styles.itemMenu,
                  { color: !async_state.black_theme ? blackBack : whiteBack },
                ]}
              >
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
                  { color: !async_state.black_theme ? blackBack : whiteBack },
                ]}
              >
                {c.name}
              </Text>
            </TouchableOpacity>
          ))
        : collectionMenu
            .filter(
              c =>
                (async_state.debug_mode && c.event === 'debug') ||
                (async_state._1с && c.event === '_1с') ||
                (c.event === 'write_off' &&
                  state_write_off.write_off_menu_visible) ||
                (c.event !== 'debug' &&
                  c.event !== '_1с' &&
                  c.event !== 'write_off' &&
                  (c.event !== 'rejectProcess' ||
                    state.checkVersionServer('1047'))),
            )
            .map(c => {
              const hasLicense = menuHasDeviceLicense(c);
              const hasCompanySub = menuHasCompanySubscription(c);
              const menuEnabled = hasLicense && hasCompanySub;
              const noAccessMessage = !hasLicense
                ? 'Нет лицензии'
                : !hasCompanySub
                ? 'Нет подписки'
                : '';

              return menuEnabled ? (
                <TouchableOpacity key={c.id} onPress={() => selectMenu(c)}>
                  <Text
                    style={[
                      styles.itemMenu,
                      {
                        color: !async_state.black_theme ? blackBack : whiteBack,
                      },
                    ]}
                  >
                    {c.name}
                  </Text>
                </TouchableOpacity>
              ) : (
                <View key={c.id} onPress={null}>
                  <Text
                    style={[
                      {
                        color: !async_state.black_theme ? blackBack : whiteBack,
                      },
                      styles.itemMenuNoSubscription,
                    ]}
                  >
                    {c.name}
                  </Text>
                  <Text
                    style={[
                      {
                        color: !async_state.black_theme ? blackBack : whiteBack,
                      },
                      styles.itemMenuNoSubscriptionInfo,
                    ]}
                  >
                    {noAccessMessage}
                  </Text>
                </View>
              );
            })}
    </ScrollView>
  );
});

const styles = StyleSheet.create({
  containerMenu: {
    zIndex: 99,
    padding: 10,
    // paddingTop: 10,
    // paddingLeft: 10,
    // paddingRight: 10,
    width: state.wDisplay,
    height: state.hDisplay * 0.9,
  },
  itemMenu: {
    height: 40,
    fontSize: 24,
  },
  itemMenuNoSubscription: { height: 30, fontSize: 24, color: my_lite_grey },
  itemMenuNoSubscriptionInfo: {
    height: 28,
    fontSize: 15,
    color: my_lite_grey,
    paddingLeft: 2,
  },
});
