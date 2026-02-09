import { Button, StyleSheet, Switch, View } from 'react-native';
import React, { useState } from 'react';
import { MyText } from '../UI/MyText';
import state_aggregation from '../service/state/state_aggregation';
import { observer } from 'mobx-react-lite';
import PublicCss from '../../style/PublicCss';
import state from '../service/state/state';
import { BtnStyle } from '../UI/buttons/BtnStyle';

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
      <MyText>Подтвердите действие</MyText>
      <MyText>
        Вы собираетесь добавить в текущий агрегат код из другого задания. Вы
        уверены, что хотите это сделать?
      </MyText>
      <View style={styles.rowQuery}>
        <MyText>Больше не спрашивать</MyText>
        <Switch
          thumbColor={
            state_aggregation.save_ignor_tasks ? '#2196f3' : '#f4f3f4'
          }
          trackColor={
            state_aggregation.save_ignor_tasks ? '#767577' : '#81b0ff'
          }
          onValueChange={() => setSaValue(!saValue)}
          value={saValue}
        />
      </View>
      <View style={styles.btnContainer}>
        {/* <Button title="Добавить" onPress={ok} /> */}
        <BtnStyle
          title="Добавить"
          style={{ width: state.wDisplay * 0.4 }}
          onPress={ok}
        />
        {/* <Button title="   Отмена   " onPress={cancel} /> */}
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
