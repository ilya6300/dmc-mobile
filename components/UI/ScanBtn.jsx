import {View, Text, Pressable, StyleSheet} from 'react-native';
import React, {useEffect, useState} from 'react';
import {mastBlue, whiteBack} from '../../style/var_style';

export const ScanBtn = props => {
  const [valueBtn, setValueBtn] = useState('');
  useEffect(() => {
    if (props.press) {
      setValueBtn('СКАНИРОВАНИЕ');
    } else {
      setValueBtn('СКАНИРОВАТЬ');
    }
  }, [props.press]);
  return (
    <Pressable
      onPressIn={props.onPressIn}
      onPressOut={props.onPressOut}
      style={styles.btnCamContainer}>
      <View style={styles.btnCam}>
        <Text style={styles.btnSnap}>{valueBtn}</Text>
      </View>
    </Pressable>
  );
};

const styles = StyleSheet.create({
  btnCamContainer: {
    width: '100%',
    borderWidth: 2,
    borderColor: mastBlue,
    borderStyle: 'solid',
    borderTopLeftRadius: 22,
    borderTopRightRadius: 22,
    borderBottomLeftRadius: 50,
    borderBottomRightRadius: 50,
    height: 110,
    overflow: 'hidden',
    backgroundColor: '#2196f333',
  },

  btnCam: {
    backgroundColor: mastBlue,
    borderRadius: 20,
    width: '101%',
    height: 60,
    alignItems: 'center',
    justifyContent: 'center',
  },
  btnSnap: {
    fontSize: 18,
    color: whiteBack,
    letterSpacing: 2,
  },
});
