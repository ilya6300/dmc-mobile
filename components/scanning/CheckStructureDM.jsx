import { View, Text, StyleSheet, Animated, PanResponder } from 'react-native';
import React, { useEffect, useState } from 'react';
import state_structure_dm from '../service/state/state_structure_dm';
import state from '../service/state/state';
import { observer } from 'mobx-react-lite';
import { MyText } from '../UI/MyText';
import async_state from '../service/state/async_state';
import { blackBack, error, tasksGreen, whiteBack } from '../../style/var_style';
import { ModalUI_v1 } from '../UI/modal/ModalUI_v1';

export const CheckStructureDM = observer(() => {
  const [result, setResult] = useState(null);

  useEffect(() => {
    setResult(state_structure_dm.checkGroupDm(state.structureDm.dm));
  }, [state.scan_allowed]);

  if (result === null) return;

  return (
    <ModalUI_v1
      flag={result !== null}
      setFlag={() => setResult(null)}
      height={120}
    >
      <View style={[styles.containerModalVisible]}>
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
                  ]}
                >
                  Код проверен!
                </Text>
                <Text
                  style={[
                    styles.textStructure,
                    {
                      color: !async_state.black_theme ? whiteBack : blackBack,
                    },
                  ]}
                >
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
                  ]}
                >
                  Отсутствует FNC1
                </Text>
                <Text
                  style={[
                    styles.textStructure,
                    {
                      color: !async_state.black_theme ? whiteBack : blackBack,
                    },
                  ]}
                >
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
              ]}
            >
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
                  ]}
                >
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
                  ]}
                >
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
                  ]}
                >
                  {state.structureDm.dm.replace(//gm, ' GS ')}{' '}
                </Text>
                <Text
                  style={[
                    styles.textStructure,
                    {
                      color: !async_state.black_theme ? whiteBack : blackBack,
                    },
                  ]}
                >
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
                  ]}
                >
                  {state.structureDm.dm}
                </Text>
                <Text
                  style={[
                    styles.textStructure,
                    {
                      color: !async_state.black_theme ? whiteBack : blackBack,
                    },
                  ]}
                >
                  отсутствует начальный символ FNC1 и символ GS и не является
                  кодом маркировки (имеет некорректную структуру)
                </Text>
              </View>
            )}
          </View>
        )}
      </View>
    </ModalUI_v1>
  );
});

const styles = StyleSheet.create({
  textContainer: {
    // gap: 100,
    width: state.wDisplay * 0.9
  },
  textStructure: {
    // flexShrink: 1,
    width: '100%',
    fontSize: 17,
  },
});
