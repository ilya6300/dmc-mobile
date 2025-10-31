import { View, Pressable, StyleSheet } from 'react-native';
import React, { useEffect, useState } from 'react';
import { mastBlue, whiteBack } from '../../style/var_style';
import state from '../service/state/state';

export const ScanBtn = props => {
  const [valueBtn, setValueBtn] = useState(65);
  useEffect(() => {
    if (props.press) {
      setValueBtn(58);
    } else {
      setValueBtn(65);
    }
  }, [props.press]);
  if (state.btn_cam_vivible || state.scan_camera) {
    return (
      <Pressable
        onPressIn={props.onPressIn}
        onPressOut={props.onPressOut}
        style={styles.btnCamContainer}
      >
        <View
          style={[styles.btnCam, { width: valueBtn, height: valueBtn }]}
        ></View>
      </Pressable>
    );
  }
};

const styles = StyleSheet.create({
  btnCamContainer: {
    width: 80,
    borderWidth: 2,
    borderColor: mastBlue,
    borderStyle: 'solid',
    borderRadius: 50,
    height: 80,
    overflow: 'hidden',
    backgroundColor: '#2196f333',
    bottom: 10,
    alignItems: 'center',
    justifyContent: 'center',
    position: 'absolute',
  },

  btnCam: {
    backgroundColor: mastBlue,
    borderRadius: 50,
  },
  btnSnap: {
    fontSize: 18,
    color: whiteBack,
    letterSpacing: 2,
  },
});
