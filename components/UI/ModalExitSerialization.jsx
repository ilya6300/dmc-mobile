import {View, Text, StyleSheet, Button} from 'react-native';
import React from 'react';
import async_state from '../service/state/async_state';
import {blackBack, whiteBack} from '../../style/var_style';
import {GrayInfo} from './GrayInfo';

export const ModalExitSerialization = ({setQueryClosed, interruptTask}) => {
  return (
    <View style={styles.modalContainer}>
      <GrayInfo text="Вы уверены, что хотите прервать выполнение сериализации? Статус задания вернется на 'Готов к сериализации'" />
      <View style={styles.btnContainer}>
        <Button
          onPress={() => setQueryClosed(false)}
          title="   Продолжить   "
        />
        <Button
          onPress={() => interruptTask()}
          title="        Прервать        "
        />
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  modalContainer: {
    flex: 1,
    width: '100%',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 50,
  },
  btnContainer: {
    width: '100%',
    flexDirection: 'row',
    justifyContent: 'space-evenly',
  },
});
