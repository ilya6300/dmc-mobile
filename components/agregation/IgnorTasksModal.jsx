import { Button, StyleSheet, Switch, View } from 'react-native';
import React, { useState } from 'react';
import { MyText } from '../UI/MyText';
import state_aggregation from '../service/state/state_aggregation';
import { observer } from 'mobx-react-lite';
import PublicCss from '../../style/PublicCss';
import state from '../service/state/state';
import { BtnStyle } from '../UI/buttons/BtnStyle';
import { SwitchBtn } from '../UI/buttons/SwitchBtn';
import { BackHandlerComponent } from '../UI/BackHandlerComponent';

const IgnorTasksModal = observer(({ setModalTadkCkeckFlag, funcOk }) => {
  const [saValue, setSaValue] = useState(false);
  const ok = () => {
    funcOk();
    if (saValue) {
      state_aggregation.setParameters('save_ignor_tasks', saValue);
    }
    setModalTadkCkeckFlag(false);
  };
  const cancel = () => {
    setModalTadkCkeckFlag(false);
  };
  return (
    <View style={PublicCss.styles.modalContainerTop}>
      <BackHandlerComponent />
      <MyText>Подтвердите действие</MyText>
      <MyText>
        Вы собираетесь добавить в текущий агрегат код из другого задания. Вы
        уверены, что хотите это сделать?
      </MyText>
      <View style={PublicCss.styles.btnContainer_sb}>
        <MyText>Больше не спрашивать</MyText>
        <SwitchBtn
          onValueChange={() => setSaValue(!saValue)}
          active={saValue}
        />
      </View>
      <View style={PublicCss.styles.btnContainer_sb}>
        <BtnStyle
          title="Добавить"
          style={{ width: state.wDisplay * 0.4 }}
          onPress={ok}
        />
        <BtnStyle
          title="Отмена"
          style={{ width: state.wDisplay * 0.4 }}
          onPress={cancel}
        />
      </View>
    </View>
  );
});

export default IgnorTasksModal;

const styles = StyleSheet.create({
  rowQuery: {
    flexDirection: 'row',
    gap: 15,
  },
  btnContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    width: state.wDisplay * 0.7,
  },
});
