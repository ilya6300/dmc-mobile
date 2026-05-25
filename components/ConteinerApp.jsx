import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  StatusBar,
} from 'react-native';
import React from 'react';
import { blackBack, mastBlue, whiteBack } from '../style/var_style';
import { DeviceInfoComponent } from './device/DeviceInfo';
import state from './service/state/state';
import { ModalMessage } from './UI/ModalMessage';
import { observer } from 'mobx-react-lite';
import { ModalserverPing } from './UI/ModalserverPing';
import async_state from './service/state/async_state';
import { CheckStructureDM } from './scanning/CheckStructureDM';
import routing from './service/routing/routing';
import { ModalRetryFunction } from './UI/ModalRetryFunction';
import { HeaderInfoBar } from './UI/HeaderInfoBar';
import state_aggregation from './service/state/state_aggregation';
import ModalUI_noAbs_v1 from './UI/modal/ModalUI_noAbs_v1';
import { AutoScan } from './test/componentsTest/AutoScan';
import PublicCss from '../style/PublicCss';

export const ConteinerApp = observer(props => {
  return (
    <View
      style={[
        styles.containerApp,
        { backgroundColor: !async_state.black_theme ? whiteBack : blackBack },
      ]}
    >
      {!props.active ? <HeaderInfoBar /> : null}

      {/* Изменяет полоску бар вверху андроида */}
      <StatusBar hidden={!state.status_bar.visible} />
      {state.status_bar.visible ? (
        <View style={styles.titleContainer}>
          <TouchableOpacity
            onPress={props.onPress}
            style={styles.menuElContainer}
          >
            {[1, 2, 3, 4, 5, 6, 7, 8, 9].map(el => (
              <View
                style={
                  props.active
                    ? styles.menuElementActive
                    : [
                        styles.menuElement,
                        {
                          backgroundColor: !async_state.black_theme
                            ? blackBack
                            : whiteBack,
                        },
                      ]
                }
                key={el}
              ></View>
            ))}
          </TouchableOpacity>
          {/* Новая версия роутинга */}
          <Text style={styles.title}>
            {routing.pages.find(p => p.active).name}
          </Text>
        </View>
      ) : null}
      {/* Компонент оповещения модального окна */}
      {state.server_msg_modal ? <ModalMessage /> : null}
      {/* Функция повтора */}
      {state.retry.modal ? <ModalRetryFunction /> : null}
      {/* Модальное окно предупреждающая, что настройки линии некорректны и предлагаем включить работу с заранее напечатанными кодами */}
      {state_aggregation.modal_no_line_aggregate ? (
        <ModalUI_noAbs_v1
          text="Не удалось получить корректные настройки линии. Убедитесь в корректности настройки линии или подтвердите включение типографских кодов агрегата"
          ok={state_aggregation.activatedtipografyMode}
          cancel={state_aggregation.closedtypografyMode}
        />
      ) : null}
      <View style={styles.childrenContainer}>{props.children}</View>
      {state.server_ping !== 0 ? <ModalserverPing /> : null}
      <View
        style={[
          styles.footerApp,
          {
            backgroundColor: !async_state.black_theme ? whiteBack : blackBack,
            color: async_state.black_theme ? whiteBack : blackBack,
          },
        ]}
      >
        {/* проверка структуры кода */}
        {/* {state.structureDm.flag && state.structureDm.dm !== null ? (
          <CheckStructureDM />
        ) : (
          null
        )} */}
        <DeviceInfoComponent />
      </View>
    </View>
  );
});

const styles = StyleSheet.create({
  containerApp: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingLeft: 10,
    paddingRight: 10,
    position: 'relative',
  },
  menuElContainer: {
    width: 30,
    height: 30,
    display: 'flex',
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    alignContent: 'space-between',
  },
  menuElementActive: {
    width: 8,
    height: 8,
    backgroundColor: '#2196f3',
  },
  menuElement: {
    width: 8,
    height: 8,
  },
  titleContainer: {
    width: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    height: 35,
    marginTop: 10,
  },
  title: {
    fontSize: 25,
    fontWeight: '400',
    color: mastBlue,
  },
  footerApp: {
    // zIndex: 99,
    // margin: 0,
    // display: 'flex',
    // alignItems: 'center',
    // justifyContent: 'center',
    // height: state.hDisplay * 0.02,
    // borderColor: 'red',
    // borderWidth: 1,
    // borderStyle: 'solid',
    height: 35,
    width: state.wDisplay,
  },

  childrenContainer: {
    // flex: 1,
    // width: '100%',
    position: 'relative',
    height: PublicCss.getHeightChildren(),
    // height: state.hDisplay * 0.95,
    // top: state.hDisplay * 0.05,
    // padding: 2
  },
  // exportLogAbsl: {
  //   position: 'absolute',
  //   zIndex: 999,
  //   bottom: state.hDisplay * 0.05,
  // },
});
