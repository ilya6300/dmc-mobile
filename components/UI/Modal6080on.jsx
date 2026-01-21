import React from 'react';
import {Button, StyleSheet, View} from 'react-native';
import {GrayInfo} from './GrayInfo';
import {error, tasksGreen} from '../../style/var_style';
import state from '../service/state/state';

const Modal6080on = props => {
  return (
    <View style={styles.modalContainer}>
      <GrayInfo text="Вы пытаетесь добавить в агрегат код, который уже имеет статус нанесён или введён в оборот" />
      <View style={styles.btnContainer}>
        <Button title="Добавить" color={tasksGreen} onPress={props.ok} />
        <Button title=" Отмена " color={error} onPress={props.cancel} />
      </View>
    </View>
  );
};

export default Modal6080on;

const styles = StyleSheet.create({
  modalContainer: {
    height: state.hDisplay,
    width: "100%",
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
