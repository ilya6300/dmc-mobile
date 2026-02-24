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
    <Pressable
      onPress={closedModal}
      style={[
        styles.messageServer,
        {
          borderLeftColor: state.color_indicator_messages,
        },
      ]}
    >
      <Text style={styles.messageServerText}>{state.server_message}</Text>
    </Pressable>
  );
});

const styles = StyleSheet.create({
  messageServer: {
    position: 'absolute',
    top: 50,
    backgroundColor: !async_state.black_theme ? '#000000d6' : '#ffffffef',
    padding: 20,
    borderRadius: 10,
    width: '100%',
    zIndex: 9999,
    borderStyle: 'solid',
    borderWidth: 1,
    borderLeftWidth: 7,
    borderColor: mastBlue,
  },
  messageServerText: {
    color: mastBlue,
    fontSize: 17,
  },
});
