import { View, Text, StyleSheet, Pressable } from 'react-native';
import React from 'react';
import { MyText } from '../UI/MyText';
import { error } from '../../style/var_style';
import state_1c from '../service/state/state_1c';

export const ItemGroupCode = props => {
  return (
    <View style={styles.containerItemAgrDm}>
      <MyText style={{ fontSize: 14 }}>
        {props.code.code.length < 28
          ? props.code.code
          : props.code.code.slice(0, 28) + '...'}
      </MyText>
      {state_1c.groupList1C.find(g => g.name === 'arhive' && g.active) ? (
        <Pressable
          onPress={() => state_1c.writeMsgCodeInList(props.code)}
          style={styles.containerI}
        >
          <Text style={styles.textI}>!</Text>
        </Pressable>
      ) : null}
    </View>
  );
};
const styles = StyleSheet.create({
  containerItemAgrDm: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    backgroundColor: '#0000004f',
    borderColor: '#b8b8b8d1',
    borderWidth: 1,
    marginBottom: 2,
    padding: 5,
    borderRadius: 3,
    color: 'white',
  },
  containerI: {
    borderStyle: 'solid',
    borderWidth: 1,
    borderColor: error,
    borderRadius: 50,
    width: 20,
    height: 20,
    justifyContent: 'center',
    alignItems: 'center',
  },
  textI: {
    color: error,
    fontWeight: '900',
    fontSize: 13,
  },
});
