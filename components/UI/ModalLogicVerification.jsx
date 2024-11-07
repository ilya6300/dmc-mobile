import {View, Text, Button, StyleSheet} from 'react-native';
import React from 'react';
import {GrayInfo} from './GrayInfo';
import {blackBack, error, whiteBack} from '../../style/var_style';
import async_state from '../service/state/async_state';
import state from '../service/state/state';

export const ModalLogicVerification = ({
  updateDefectDm,
  setVerificationDefect,
}) => {
  return (
    <View style={styles.modalContainer}>
      <GrayInfo text="Вы уверены, что хотите отбраковать неотмеченные позиции?" />
      <View style={styles.btnContainer}>
        <Button
          onPress={() => setVerificationDefect(false)}
          title="    Отменить    "
        />
        <Button onPress={updateDefectDm} color={error} title="Отбраковать" />
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  modalContainer: {
    position: 'absolute',
    zIndex: 99,
    top: 0,
    left: 0,
    width: '105%',
    height: '110%',
    backgroundColor: !async_state.black_theme ? whiteBack : blackBack,
    // display: 'flex',
    flex: 1,
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'space-evenly',
  },
  btnContainer: {
    width: '100%',
    flexDirection: 'row',
    justifyContent: 'space-evenly',

    // alignItems: 'space-evenly',
  },
});
