import {Text, Pressable, StyleSheet} from 'react-native';
import React from 'react';
import state from '../service/state/state';

export const ModalMessage = () => {
  const closedModal = async () => {
    await state.visibleMessageServer(false);
  };
  return (
    <Pressable onPress={closedModal} style={styles.messageServer}>
      <Text style={styles.messageServerText}>{state.server_message}</Text>
    </Pressable>
  );
};

const styles = StyleSheet.create({
  messageServer: {
    position: 'absolute',
    top: 50,
    backgroundColor: '#000000d6',
    padding: 20,
    borderRadius: 20,
    width: '100%',
    zIndex: 999,
  },
  messageServerText: {
    color: 'white',
    fontSize: 17,
    textAlign: 'center',
  },
});
