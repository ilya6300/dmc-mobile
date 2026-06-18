import {View, Text, StyleSheet, Pressable} from 'react-native';
import React, {useState} from 'react';
import async_state from '../service/state/async_state';
import {MyText} from '../UI/MyText';
import {blackBack, tasksGreen, whiteBack} from '../../style/var_style';
import {observer} from 'mobx-react-lite';
import state from '../service/state/state';

export const ModeAgregationComponent = observer(({swiftModeAggr}) => {
  const [hoverModalFlag, setHoverModalFlag] = useState(false);

  const HoverModal = () => {
    if (hoverModalFlag) {
      return (
        <View style={styles.hoverModalContainer}>
          {async_state.mode_scan_unit ? (
            <View>
              <Text style={styles.textInfo}>
                Включен режим изменения отсканированных, что означает:
              </Text>
              <Text style={styles.textInfo}>
                Те коды коды которые вы отсканируете, вы можете сделать с ними
                следующией действия: изъять, отбраковать.
              </Text>
              <Text style={styles.textInfo}>
                При этом, если вы отсканировали несколько кодов из текущего
                агрегата, чтобы сделать с ними вышеуказанные действия, вы можете
                в этот агрегат добавить новые коды.
              </Text>
              <Text style={styles.textInfo}>
                Все изменения вступят в силу, когда вы нажмёте [ действие ] и
                выберите в новом меню необходимое действие
              </Text>
            </View>
          ) : (
            <View>
              <Text style={styles.textInfo}>
                Включен режим изменения НЕ отсканированных, что означает:
              </Text>
              <Text style={styles.textInfo}>
                Те коды коды которые вы НЕ отсканируете, вы можете сделать с
                ними следующией действия: изъять, отбраковать.
              </Text>
              <Text style={styles.textInfo}>
                Все изменения вступят в силу, когда вы нажмёте [ действие ] и
                выберите в новом меню необходимое действие
              </Text>
            </View>
          )}
        </View>
      );
    }
  };
  return (
    <View style={styles.containerComponent}>
      <Pressable
        style={styles.i_container}
        onPressIn={() => setHoverModalFlag(true)}
        onPressOut={() => setHoverModalFlag(false)}>
        <Text style={styles.i}>i</Text>
        <HoverModal />
      </Pressable>
      <MyText style={{fontSize: 13}}>
        Изменение
        {async_state.mode_scan_unit
          ? ' отсканированных'
          : ' не отсканированных'}
      </MyText>
      <Pressable
        style={[
          styles.mySwiftContainer,
          {
            justifyContent: async_state.mode_scan_unit
              ? 'flex-end'
              : 'flex-start',
          },
        ]}
        onPress={swiftModeAggr}>
        <View style={styles.mySwift}>
          <Text style={styles.mySwiftText}>
            {async_state.mode_scan_unit ? 'От' : 'Нет'}
          </Text>
        </View>
      </Pressable>
    </View>
  );
});

const styles = StyleSheet.create({
  containerComponent: {
    zIndex: 3,
    width: '100%',
    height: 30,
    display: 'flex',
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
    marginTop: 5,
  },
  mySwiftContainer: {
    height: 23,
    width: 44,
    borderRadius: 4,
    borderColor: tasksGreen,
    backgroundColor: '#28ad0d30',
    borderWidth: 1,
    borderStyle: 'solid',
    display: 'flex',
    flexDirection: 'row',
    alignItems: 'center',
    paddingLeft: 1,
    paddingRight: 1.5,
  },
  mySwift: {
    height: 19,
    width: 21,
    backgroundColor: tasksGreen,
    borderRadius: 4,
    alignItems: 'center',
    justifyContent: 'center',
  },
  mySwiftText: {
    color: 'white',
    fontWeight: 'bold',
  },
  i_container: {
    width: 22,
    height: 22,
    borderRadius: 50,
    borderWidth: 1,
    borderStyle: 'solid',
    borderColor: tasksGreen,
    alignItems: 'center',
    justifyContent: 'center',
    paddingBottom: 4,
    position: 'relative',
  },
  i: {
    fontWeight: '800',
    color: tasksGreen,
    fontSize: 16,
  },
  hoverModalContainer: {
    zIndex: 999,
    backgroundColor: blackBack,
    borderWidth: 1,
    borderStyle: 'solid',
    borderRadius: 6,
    borderColor: whiteBack,
    alignItems: 'center',
    justifyContent: 'center',
    position: 'absolute',
    left: 0,
    top: 40,
    width: state.wDisplay * 0.9,
    padding: 8,
  },
  textInfo: {
    color: whiteBack,
    fontSize: 16,
    marginBottom: 5,
  },
});
