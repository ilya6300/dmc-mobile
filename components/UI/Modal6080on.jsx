import React from 'react';
import { Button, StyleSheet, View } from 'react-native';
import { GrayInfo } from './GrayInfo';
import { error, tasksGreen } from '../../style/var_style';
import state from '../service/state/state';
import { BtnStyle } from './buttons/BtnStyle';
import state_aggregation from '../service/state/state_aggregation';
import { BackHandlerComponent } from './BackHandlerComponent';

const Modal6080on = props => {
  return (
    <View style={styles.modalContainer}>
      <BackHandlerComponent />
      {state_aggregation.type_aggretion === 'new' ? (
        <GrayInfo text="Вы пытаетесь добавить агрегат, который уже имеет статус нанесён или введён в оборот" />
      ) : (
        <GrayInfo text="Вы пытаетесь изменить агрегат, который уже имеет статус нанесён или введён в оборот" />
      )}
      <View style={styles.btnContainer}>
        {/* <Button title="Добавить" color={tasksGreen} onPress={props.ok} /> */}
        <BtnStyle
          title="Продолжить"
          style={{ width: state.wDisplay * 0.4 }}
          onPress={props.ok}
          color={tasksGreen}
        />
        {/* <Button title=" Отмена " color={error} onPress={props.cancel} /> */}
        <BtnStyle
          title="Отмена"
          style={{ width: state.wDisplay * 0.4 }}
          color={error}
          onPress={props.cancel}
        />
      </View>
    </View>
  );
};

export default Modal6080on;

const styles = StyleSheet.create({
  modalContainer: {
    height: state.hDisplay,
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
