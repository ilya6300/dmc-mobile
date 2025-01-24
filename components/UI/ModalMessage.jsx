import {Text, Pressable, StyleSheet} from 'react-native';
import React from 'react';
import state from '../service/state/state';
import {observer} from 'mobx-react-lite';
import {error} from '../../style/var_style';
import {MyText} from './MyText';

export const ModalMessage = observer(() => {
  const closedModal = async () => {
    await state.visibleMessageServer(false);
  };
  return (
    <Pressable onPress={closedModal} style={styles.messageServer}>
      <MyText style={styles.messageServerText}>{state.server_message}</MyText>
    </Pressable>
  );
});

const styles = StyleSheet.create({
  messageServer: {
    position: 'absolute',
    top: 50,
    backgroundColor: '#000000d6',
    padding: 20,
    borderRadius: 20,
    width: '100%',
    zIndex: 999,
    borderStyle: 'solid',
    borderWidth: 1,
    borderColor: error,
  },
  messageServerText: {
    color: error,
    fontSize: 17,
    textAlign: 'center',
  },
});
