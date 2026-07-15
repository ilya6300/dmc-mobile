import {
  View,
  Text,
  ScrollView,
  RefreshControl,
  ActivityIndicator,
} from 'react-native';
import React, { useEffect, useState } from 'react';
import { ItemTaskAggregation } from './ItemTaskAggregation';
import { MyText } from '../UI/MyText';
import apiRequest from '../service/api/api.request';
import filter from '../service/utils/filter';
import state_aggregation from '../service/state/state_aggregation';
import state from '../service/state/state';

export const ListTaskAggregation = ({
  setAgregationListOpen,
  setAgregationNew,
}) => {
  const [tasks, setTasks] = useState(null);

  const getTasks = async () => {
    const res = await apiRequest.getAllTasks(
      0,
      20,
      'statuses=60&statuses=61',
      'card',
    );
    if (res.length === 0) {
      return;
    }
    console.log('!res', res);
    setTasks(
      filter.sortBA(
        res.filter(task => task.product.type !== 'BUNDLE'),
        'taskid',
      ),
    );
  };

  const goTask = async task => {
    try {
      // 1. Валидация статуса задания
      if (task.status === 61) {
        state.visibleMessageServer(
          true,
          'Задание уже в работе. Откройте его в списке активных заданий.',
        );
        return;
      }

      if (task.status !== 60) {
        state.visibleMessageServer(
          true,
          `Неизвестный статус задания (${task.status}).`,
        );
        return;
      }

      // 2. Сброс состояния агрегации
      state_aggregation.resetaggregationCollection();
      state_aggregation.aggregationCollection.level = 0;

      // 3. Загрузка данных задания
      const group = await state_aggregation.getInfoThisAggregate(task.taskid);

      if (!group) {
        state.visibleMessageServer(
          false,
          'Не удалось загрузить задание. Попробуйте ещё раз.',
        );
        return;
      }

      // 4. Успех — переход к сборке агрегата
      setAgregationListOpen(false);
      setAgregationNew(true);
    } catch (e) {
      console.error('goTask error', e);
      state.visibleMessageServer(
        false,
        'Ошибка при загрузке задания. Проверьте соединение.',
      );
    }
  };

  useEffect(() => {
    getTasks();
  }, []);

  if (tasks !== null) {
    return (
      <ScrollView
      // onMomentumScrollEnd={getTasks}
      // refreshControl={
      //   <RefreshControl refreshing={false} onRefresh={onRefresh} />
      // }
      >
        {tasks.map(task => (
          <ItemTaskAggregation task={task} key={task.taskid} goTask={goTask} />
        ))}
        {/* {loadingTasks && tasks.length > 2 ? (
          <ActivityIndicator size="large" color="#00ff00" />
        ) : (
          <></>
        )} */}
      </ScrollView>
    );
  } else {
    return <MyText>Загрузка</MyText>;
  }
};
