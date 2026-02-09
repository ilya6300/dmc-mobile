import { Text, Pressable, StyleSheet } from 'react-native';
import React from 'react';
import state from '../service/state/state';
import { observer } from 'mobx-react-lite';
import { error, mastBlue } from '../../style/var_style';
import async_state from '../service/state/async_state';

export const ModalMessage = observer(() => {
  const closedModal = async () => {
    await state.visibleMessageServer(false);
  };
  return (
    <Pressable onPress={closedModal} style={styles.messageServer}>
      <Text style={styles.messageServerText}>{state.server_message}</Text>
    </Pressable>
  );
});

//   border: 1px solid #3e97e6;

//   border-radius: 10px;
//   background: #ddd;

const styles = StyleSheet.create({
  messageServer: {
    position: 'absolute',
    top: 50,
    backgroundColor: !async_state.black_theme ? '#000000d6' : '#ffffffef',
    padding: 20,
    borderRadius: 10,
    width: '100%',
    zIndex: 999,
    borderStyle: 'solid',
    borderWidth: 1,
    borderColor: mastBlue,
    borderLeftWidth: 7,
    borderLeftColor: error,
  },
  messageServerText: {
    color: mastBlue,
    fontSize: 17,
    // textAlign: 'center',
  },
});
