import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  StatusBar,
  ScrollView,
} from 'react-native';
import React from 'react';
import { blackBack, mastBlue, tasksGreen, whiteBack } from '../style/var_style';
import state from './service/state/state';
import { ModalMessage } from './UI/ModalMessage';
import { observer } from 'mobx-react-lite';
import { DeviceInfoComponent } from './device/DeviceInfo';
import { ModalserverPing } from './UI/ModalserverPing';
import async_state from './service/state/async_state';
import { CheckStructureDM } from './scanning/CheckStructureDM';
import routing from './service/routing/routing';
import { ModalRetryFunction } from './UI/ModalRetryFunction';
import { HeaderInfoBar } from './UI/HeaderInfoBar';
import state_aggregation from './service/state/state_aggregation';
import ModalUI_noAbs_v1 from './UI/modal/ModalUI_noAbs_v1';
import PublicCss from '../style/PublicCss';

export const ConteinerApp = observer(props => {
  const baseColor = !async_state.black_theme ? '255, 255, 255' : '0, 0, 0';
  const styles = StyleSheet.create({
    containerApp: {
      flex: 1,
      alignItems: 'center',
      justifyContent: 'space-between',
      // paddingLeft: 10,
      // paddingRight: 10,
      position: 'relative',
      // width: state.wDisplay,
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
    headerContainer: {
      width: '100%',
      top: 1,
      // opacity: 0.5,
      // elevation: 8,
      position: 'absolute',
      zIndex: 999,
    },
    titleContainer: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      // height: 50,
      // marginTop: 10,
      marginTop: 5,
      paddingLeft: 10,
      paddingRight: 10,
    },
    title: {
      paddingTop: 10,
      fontSize: 25,
      fontWeight: '400',
      color: mastBlue,
    },
    footerApp: {
      width: state.wDisplay,
    },

    childrenContainer: {
      position: 'relative',
      height: PublicCss.getHeightChildren(),
      // paddingTop: state.hDisplay * 0.075,
      paddingTop: PublicCss.getPaddingChildren(),
      paddingLeft: 10,
      paddingRight: 10,
    },

    containerIDClient: {
      width: '100%',
      flexDirection: 'row',
      justifyContent: 'flex-end',
      // paddingRight: 3,
      // zIndex: 11,
      alignItems: 'center',
      position: 'relative',
      zIndex: 9999,
    },
    messageTextContainer: {
      height: state.hDisplay * 0.05,
    },
    messageText: {
      color: tasksGreen,
    },
    barHeaderHeight: {
      height: 20,
    },
    // Плавная градиентная тень на чистом CSS (кроссплатформенная)
    headerShadow: {
      position: 'absolute',
      bottom: -18.5, // Выносим тень строго под сплошную границу хедера
      left: 0,
      right: 0,
      width: state.wDisplay,
      height: 24, // Высота (длина) самого перехода
      zIndex: 999,
    },
    shadowLine: {
      position: 'absolute',
      left: 0,
      right: 0,
    },
  });
  // const [modalStatistics, setModalStatistics] = useState(false);
  // const [message, setMessage] = useState('');

  // const HeaderShodow = () => {
  //   return (
  //     <View style={styles.headerShadow}>
  //       <View
  //         style={[
  //           styles.shadowLine,
  //           {
  //             height: 1,
  //             top: 20,
  //             backgroundColor: `rgba(${baseColor}, 0.05)`,
  //           },
  //         ]}
  //       />
  //       <View
  //         style={[
  //           styles.shadowLine,
  //           {
  //             height: 1,
  //             top: 19,
  //             backgroundColor: `rgba(${baseColor}, 0.10)`,
  //           },
  //         ]}
  //       />
  //       <View
  //         style={[
  //           styles.shadowLine,
  //           {
  //             height: 1,
  //             top: 18,
  //             backgroundColor: `rgba(${baseColor}, 0.15)`,
  //           },
  //         ]}
  //       />
  //       <View
  //         style={[
  //           styles.shadowLine,
  //           {
  //             height: 1,
  //             top: 17,
  //             backgroundColor: `rgba(${baseColor}, 0.20)`,
  //           },
  //         ]}
  //       />
  //       <View
  //         style={[
  //           styles.shadowLine,
  //           {
  //             height: 1,
  //             top: 16,
  //             backgroundColor: `rgba(${baseColor}, 0.25)`,
  //           },
  //         ]}
  //       />
  //       <View
  //         style={[
  //           styles.shadowLine,
  //           {
  //             height: 1,
  //             top: 15,
  //             backgroundColor: `rgba(${baseColor}, 0.30)`,
  //           },
  //         ]}
  //       />
  //       <View
  //         style={[
  //           styles.shadowLine,
  //           {
  //             height: 1,
  //             top: 14,
  //             backgroundColor: `rgba(${baseColor}, 0.35)`,
  //           },
  //         ]}
  //       />
  //       <View
  //         style={[
  //           styles.shadowLine,
  //           {
  //             height: 1,
  //             top: 13,
  //             backgroundColor: `rgba(${baseColor}, 0.4)`,
  //           },
  //         ]}
  //       />
  //       <View
  //         style={[
  //           styles.shadowLine,
  //           {
  //             height: 1,
  //             top: 12,
  //             backgroundColor: `rgba(${baseColor}, 0.45)`,
  //           },
  //         ]}
  //       />
  //       <View
  //         style={[
  //           styles.shadowLine,
  //           {
  //             height: 1,
  //             top: 11,
  //             backgroundColor: `rgba(${baseColor}, 0.5)`,
  //           },
  //         ]}
  //       />
  //       <View
  //         style={[
  //           styles.shadowLine,
  //           {
  //             height: 1,
  //             top: 10,
  //             backgroundColor: `rgba(${baseColor}, 0.55)`,
  //           },
  //         ]}
  //       />
  //       <View
  //         style={[
  //           styles.shadowLine,
  //           {
  //             height: 1,
  //             top: 9,
  //             backgroundColor: `rgba(${baseColor}, 0.6)`,
  //           },
  //         ]}
  //       />
  //       <View
  //         style={[
  //           styles.shadowLine,
  //           {
  //             height: 1,
  //             top: 8,
  //             backgroundColor: `rgba(${baseColor}, 0.65)`,
  //           },
  //         ]}
  //       />
  //       <View
  //         style={[
  //           styles.shadowLine,
  //           {
  //             height: 1,
  //             top: 7,
  //             backgroundColor: `rgba(${baseColor}, 0.7)`,
  //           },
  //         ]}
  //       />
  //       <View
  //         style={[
  //           styles.shadowLine,
  //           {
  //             height: 1,
  //             top: 6,
  //             backgroundColor: `rgba(${baseColor}, 0.75)`,
  //           },
  //         ]}
  //       />
  //       <View
  //         style={[
  //           styles.shadowLine,
  //           {
  //             height: 1,
  //             top: 5,
  //             backgroundColor: `rgba(${baseColor}, 0.8)`,
  //           },
  //         ]}
  //       />
  //       <View
  //         style={[
  //           styles.shadowLine,
  //           {
  //             height: 1,
  //             top: 4,
  //             backgroundColor: `rgba(${baseColor}, 0.85)`,
  //           },
  //         ]}
  //       />
  //       <View
  //         style={[
  //           styles.shadowLine,
  //           {
  //             height: 1,
  //             top: 3,
  //             backgroundColor: `rgba(${baseColor}, 0.9)`,
  //           },
  //         ]}
  //       />
  //       <View
  //         style={[
  //           styles.shadowLine,
  //           {
  //             height: 1,
  //             top: 2,
  //             backgroundColor: `rgba(${baseColor}, 0.95)`,
  //           },
  //         ]}
  //       />
  //       <View
  //         style={[
  //           styles.shadowLine,
  //           {
  //             height: 1,
  //             top: 1,
  //             backgroundColor: `rgba(${baseColor})`,
  //           },
  //         ]}
  //       />
  //     </View>
  //   );
  // };

  return (
    <View
      style={[
        { backgroundColor: !async_state.black_theme ? whiteBack : blackBack },
        styles.containerApp,
      ]}
    >
      {!props.active ? <HeaderInfoBar /> : null}
      {/* Изменяет полоску бар вверху андроида */}
      <StatusBar hidden={!state.status_bar.visible} />
      {state.status_bar.visible ? (
        <View style={styles.headerContainer}>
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
          {/* Имитация размытой тени/перехода через каскад слоев */}
          {/* <HeaderShodow /> */}
        </View>
      ) : (
        <View style={styles.barHeaderHeight}></View>
      )}
      {/* Компонент оповещения модального окна */}
      {state.server_msg_modal ? <ModalMessage /> : null}
      {/* Функция повтора */}
      {state.retry.modal ? <ModalRetryFunction /> : null}
      {/* Модальное окно предупреждающая, что настройки линии некорректны и предлагаем включить работу с заранее напечатанными кодами */}
      {state_aggregation.modal_no_line_aggregate ? (
        <View style={PublicCss.styles.containerAgregation}>
          <ModalUI_noAbs_v1
            text="Не удалось получить корректные настройки линии. Убедитесь в корректности настройки линии или подтвердите включение типографских кодов агрегата"
            ok={state_aggregation.activatedtipografyMode}
            cancel={state_aggregation.closedtypografyMode}
          />
        </View>
      ) : null}
      <View style={styles.childrenContainer}>{props.children}</View>
      {state.server_ping !== 0 ? <ModalserverPing /> : null}
      {/* <View
        style={[
          styles.footerApp,
          {
            backgroundColor: !async_state.black_theme ? whiteBack : blackBack,
            color: async_state.black_theme ? whiteBack : blackBack,
          },
        ]}
      > */}
      {/* проверка структуры кода */}
      {/* {state.structureDm.flag && state.structureDm.dm !== null ? (
          <CheckStructureDM />
        ) : (
          null
        )} */}
      {/* </View> */}
      <DeviceInfoComponent  />
    </View>
  );
});
