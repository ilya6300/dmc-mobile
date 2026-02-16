import {
  Pressable,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  View,
} from 'react-native';
import React, { useState } from 'react';
import { MyText } from '../UI/MyText';
import state_broadcast from '../service/state/state_broadcast';

export const BroadCastInstruction = () => {
  const [visibleInstruction, setVisibleInstruction] = useState(false);
  const [visibleList, setVisibleList] = useState(false);
  const [message, setMessage] = useState('Показать список');

  const pressList = () => {
    if (!visibleList) {
      setMessage('Скрыть список broadcast');
    } else {
      setMessage('Показать список broadcast');
    }
    setVisibleList(!visibleList);
  };

  return (
    <View style={styles.instructionContainer}>
      <TouchableOpacity
        onPress={() => setVisibleInstruction(!visibleInstruction)}
      >
        <MyText style={styles.titleTextCls}>Инструкция по настройке ТСД</MyText>
      </TouchableOpacity>

      {visibleInstruction ? (
        <>
          <MyText style={styles.textCls}>
            Если DMC Mobile поддерживает работу с ТСД, то настройках
            сканирования ТСД необходимо выставить "broadcast event" или "intent
            output". Ниже привидён список настроек broadcast("action" и "value"
            или "data"). Данные параметры переписывать строго запрещено! Если
            это произошло, сбросьте настройки модуля сканера в заводские.
          </MyText>
          <Pressable onPress={pressList}>
            <MyText style={styles.listVisible}>{message}</MyText>
          </Pressable>
          {visibleList ? (
            <ScrollView>
              {state_broadcast.broadcast_data.map(b => (
                <View key={Date.now()} style={styles.rowContainer}>
                  <MyText>action: {b.action}</MyText>
                  <MyText>data или value: {b.datakey}</MyText>
                </View>
              ))}
            </ScrollView>
          ) : (
            <></>
          )}
        </>
      ) : (
        <></>
      )}
    </View>
  );
};
const styles = StyleSheet.create({
  instructionContainer: {
    marginBottom: 25,
  },
  titleTextCls: {
    height: 25,
    fontSize: 17,
    marginBottom: 15,
  },
  textCls: {
    fontSize: 15,
    lineHeight: 18,
  },
  listVisible: {
    color: '#625e5ee0',
    fontSize: 16,
    textAlign: 'center',
    width: '100%',
    // marginBottom: 25,
    marginTop: 10,
  },
  rowContainer: {
    borderWidth: 1,
    borderStyle: 'solid',
    borderColor: '#625e5e0',
    borderBottomWidth: 0,
    padding: 5,
  },
});
