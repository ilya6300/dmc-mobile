import { StyleSheet,  TouchableOpacity } from 'react-native';
import React from 'react';
import { MyText } from '../UI/MyText';
import async_state from '../service/state/async_state';
import { observer } from 'mobx-react-lite';
import { SwitchBtn } from '../UI/buttons/SwitchBtn';

const IgnoreTasks = observer(() => {
  const toggleSwitch = () => {
    const next = !async_state.ignor_tasks;
    console.log(
      `Агрегация: игнорировать проверку задания — ${next ? 'включено' : 'выключено'}`,
    );
    async_state.getStoreData('ignor_tasks', next);
  };
  return (
    <TouchableOpacity onPress={toggleSwitch} style={[styles.containerSwitch]}>
      <MyText style={[styles.textSwift]}>
        Игнорировать проверку на задание
      </MyText>
      <SwitchBtn
        onValueChange={toggleSwitch}
        active={async_state.ignor_tasks}
      />
    </TouchableOpacity>
  );
});

export default IgnoreTasks;

const styles = StyleSheet.create({
  containerSwitch: {
    width: '100%',
    height: 60,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  textSwift: {
    fontSize: 15,
    width: '80%',
  },
});
