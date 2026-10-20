import { View, ScrollView, RefreshControl } from 'react-native';
import React, { useEffect, useState } from 'react';
import { ItemTaskAggregation } from './ItemTaskAggregation';
import { MyText } from '../UI/MyText';
import apiRequest from '../service/api/api.request';
import filter from '../service/utils/filter';
import state_aggregation from '../service/state/state_aggregation';
import state from '../service/state/state';
import { BtnStyle } from '../UI/buttons/BtnStyle';
import PublicCss from '../../style/PublicCss';

export const ListTaskAggregation = ({
  setAgregationListOpen,
  onReadyToOpenWorkArea,
}) => {
  const [tasks, setTasks] = useState(null);

  const [loadingTasks, setLoadingTasks] = useState(false);

  const getTasks = async () => {
    try {
      setLoadingTasks(true);

      const res = await apiRequest.getAllTasks(
        0,
        20,
        'statuses=60&statuses=61',
        'card',
      );
      if (res.length === 0) {
        return;
      }

      setTasks(
        filter.sortBA(
          res.filter(task => task.product.type !== 'BUNDLE'),
          'taskid',
        ),
      );
    } catch (e) {
      console.error('Не удалось получить список заданий агрегации.', e);
    } finally {
      setLoadingTasks(false);
    }
  };

  const goTask = async task => {
    try {
      state_aggregation.resetaggregationCollection();
      state_aggregation.resetAggregationBuildMode();
      state_aggregation.aggregationCollection.task = task.taskid;
      await state_aggregation.getDimensions(task);
      const levels = state_aggregation.structure_list_aggregation.map(item =>
        Number(item.level),
      );
      const checkLifeTask = await apiRequest.getTaskID(task.taskid);
      if (checkLifeTask.status !== 60 && checkLifeTask.status !== 61) {
        return state.visibleMessageServer(
          false,
          'Недопустимый статус задания',
          checkLifeTask.status,
        );
      }
      if (!levels.length) {
        return state.visibleMessageServer(
          false,
          'У задания нет уровней агрегации.',
        );
      }

      const minLevel = Math.min(...levels);
      state_aggregation.aggregationCollection.level = minLevel;
      const group = await state_aggregation.getInfoThisAggregate(task.taskid);
      if (!group) {
        state.visibleMessageServer(
          false,

          'Не удалось загрузить задание. Попробуйте ещё раз.',
        );
        return;
      }

      state_aggregation.setParameters('agregationLoading', true);

      setAgregationListOpen(false);

      onReadyToOpenWorkArea?.();
    } catch (e) {
      console.error('goTask error', e);

      state.visibleMessageServer(
        false,

        'Ошибка при загрузке задания. Проверьте соединение.',
      );
    }
  };

  const exitList = () => {
    setAgregationListOpen(false);
  };

  useEffect(() => {
    getTasks();
  }, []);

  if (tasks !== null) {
    return (
      <View
        style={[
          PublicCss.styles.containerAgregation,
          PublicCss.styles.listContainer,
        ]}
      >
        <ScrollView
          refreshControl={
            <RefreshControl refreshing={loadingTasks} onRefresh={getTasks} />
          }
        >
          {tasks.map(task => (
            <ItemTaskAggregation
              task={task}
              key={task.taskid}
              goTask={goTask}
            />
          ))}
        </ScrollView>

        <BtnStyle
          style={{ width: state.wDisplay * 0.8 }}
          title="Отсканировать код"
          onPress={exitList}
        />
      </View>
    );
  }

  return <MyText>Загрузка</MyText>;
};
