import { View, Text, StyleSheet } from 'react-native';
import React from 'react';
import state from '../../service/state/state';
import { GrayInfo } from '../GrayInfo';
import { BtnStyle } from '../buttons/BtnStyle';
import {
  blackBack,
  error,
  tasksGreen,
  whiteBack,
} from '../../../style/var_style';
import async_state from '../../service/state/async_state';
import PublicCss from '../../../style/PublicCss';

const ModalUI_noAbs_v1 = props => {
  return (
    <View
      style={[
        styles.modalContainer,
        { backgroundColor: !async_state.black_theme ? whiteBack : blackBack },
      ]}
    >
      <GrayInfo text={props.text} />
      <View style={styles.btnContainer}>
        {/* <Button title="Добавить" color={tasksGreen} onPress={props.ok} /> */}
        <BtnStyle
          title="Подтвердить"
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

export default ModalUI_noAbs_v1;

const styles = StyleSheet.create({
  modalContainer: {
    height: PublicCss.getHeightChildren(),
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
