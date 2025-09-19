import {View, Text, StyleSheet, Animated, PanResponder} from 'react-native';
import React, {useEffect, useState} from 'react';
import state_structure_dm from '../service/state/state_structure_dm';
import state from '../service/state/state';
import {observer} from 'mobx-react-lite';
import {MyText} from '../UI/MyText';
import async_state from '../service/state/async_state';
import {blackBack, error, tasksGreen, whiteBack} from '../../style/var_style';

export const CheckStructureDM = observer(() => {
  const transleteY = new Animated.Value(0);
  const panResponder = PanResponder.create({
    onStartShouldSetPanResponder: () => true,
    onMoveShouldSetPanResponder: () => true,
    onPanResponderMove: (_, gestureState) => {
      if (gestureState.dy < -50) {
        transleteY.setValue(gestureState.dy);
      }
    },

    onPanResponderRelease: (_, gestureState) => {
      if (gestureState.dy < -50) {
        Animated.spring(transleteY, {
          toValue: -415,
          useNativeDriver: true,
        }).start();
      } else {
        Animated.spring(transleteY, {
          toValue: 0,
          useNativeDriver: true,
        }).start();
      }
    },
  });
  const [result, setResult] = useState(null);

  useEffect(() => {
    console.log('state.structureDm', state.structureDm);
    setResult(state_structure_dm.checkGroupDm(state.structureDm.dm));
  }, [state.scan_allowed]);

  if (result === null) return;

  return (
    <Animated.View
      style={{
        flex: 1,
        transform: [{translateY: transleteY}],
      }}>
      <View
        {...panResponder.panHandlers}
        style={[
          styles.containerModalVisible,
          {
            backgroundColor: !async_state.black_theme ? '#3b3838' : '#b9b9b9',
          },
        ]}>
        {result.valid ? (
          <View>
            {result.fnc1 !== null ? (
              <View style={styles.textContainer}>
                <Text
                  style={[
                    styles.textStructure,
                    {
                      color: tasksGreen,
                    },
                  ]}>
                  Код проверен!
                </Text>
                <Text
                  style={[
                    styles.textStructure,
                    {
                      color: !async_state.black_theme ? whiteBack : blackBack,
                    },
                  ]}>
                  FNC1 {result.gtin} {result.tail}
                </Text>
              </View>
            ) : (
              <View style={styles.textContainer}>
                <Text
                  style={[
                    styles.textStructure,
                    {
                      color: error,
                    },
                  ]}>
                  Отсутствует FNC1
                </Text>
                <Text
                  style={[
                    styles.textStructure,
                    {
                      color: !async_state.black_theme ? whiteBack : blackBack,
                    },
                  ]}>
                  {result.gtin} {result.tail}
                </Text>
              </View>
            )}
          </View>
        ) : (
          <View>
            <Text
              style={[
                styles.textStructure,
                {
                  color: error,
                },
              ]}>
              Код невалиден
            </Text>
            {state.structureDm.dm.charCodeAt(0) === 29 ||
            (state.structureDm.dm.charCodeAt(0) === 232 &&
              state.structureDm.dm.match(//)) ? (
              <View style={styles.textContainer}>
                <Text
                  style={[
                    styles.textStructure,
                    {
                      color: error,
                    },
                  ]}>
                  {state.structureDm.dm
                    .replace(/^./, 'FNC1 ')
                    .replace(//gm, ' GS ')}
                </Text>
                <Text
                  style={[
                    styles.textStructure,
                    {
                      color: !async_state.black_theme ? whiteBack : blackBack,
                    },
                  ]}>
                  не является кодом маркировки (имеет некорректную структуру)
                </Text>
              </View>
            ) : state.structureDm.dm.charCodeAt(0) !== 29 ||
              (state.structureDm.dm.charCodeAt(0) !== 232 &&
                state.structureDm.dm.match(//)) ? (
              <View style={styles.textContainer}>
                <Text
                  style={[
                    styles.textStructure,
                    {
                      color: error,
                    },
                  ]}>
                  {state.structureDm.dm.replace(//gm, ' GS ')}{' '}
                </Text>
                <Text
                  style={[
                    styles.textStructure,
                    {
                      color: !async_state.black_theme ? whiteBack : blackBack,
                    },
                  ]}>
                  отсутствует начальный символ FNC1 и не является кодом
                  маркировки (имеет некорректную структуру)
                </Text>
              </View>
            ) : (
              <View style={styles.textContainer}>
                <Text
                  style={[
                    styles.textStructure,
                    {
                      color: error,
                    },
                  ]}>
                  {state.structureDm.dm}
                </Text>
                <Text
                  style={[
                    styles.textStructure,
                    {
                      color: !async_state.black_theme ? whiteBack : blackBack,
                    },
                  ]}>
                  отсутствует начальный символ FNC1 и символ GS и не является
                  кодом маркировки (имеет некорректную структуру)
                </Text>
              </View>
            )}
          </View>
        )}
      </View>
    </Animated.View>
  );
});

const styles = StyleSheet.create({
  containerModalVisible: {
    position: 'absolute',
    zIndex: 9999,
    bottom: -430,
    // bottom: -state.hDisplay * 0.23,
    left: -state.wDisplay * 0.502,
    width: state.wDisplay * 1,
    // height: state.hDisplay * 0.31,
    height: 470,
    paddingLeft: 30,
    paddingRight: 30,
    paddingTop: 15,
    paddingBottom: 30,
    borderTopLeftRadius: 8,
    borderTopRightRadius: 8,
  },
  textContainer: {
    gap: 100,
    width: state.wDisplay * 0.85,
  },
  textStructure: {
    flexShrink: 1,
    width: '100%',
    fontSize: 17,
  },
});
