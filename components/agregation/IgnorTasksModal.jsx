import {Switch, View} from 'react-native';
import React from 'react';
import {MyText} from '../UI/MyText';
import state_aggregation from '../service/state/state_aggregation';

const IgnorTasksModal = () => {
  return (
    <View>
      <MyText>Подтвердите действие</MyText>
      <MyText>
        Вы собираетесь добавить в текущий агрегат код из другого задания. Вы
        уверены, что хотите это сделать?
      </MyText>
      <View>
        <MyText>Больше не спрашивать</MyText>
        <Switch
          thumbColor={
            state_aggregation.save_ignor_tasks ? '#2196f3' : '#f4f3f4'
          }
          trackColor={
            state_aggregation.save_ignor_tasks ? '#767577' : '#81b0ff'
          }
          onValueChange={() =>
            state_aggregation.setParameters(
              'save_ignor_tasks',
              !state_aggregation.save_ignor_tasks,
            )
          }
          value={state_aggregation.save_ignor_tasks}
        />
      </View>
    </View>
  );
};

export default IgnorTasksModal;
