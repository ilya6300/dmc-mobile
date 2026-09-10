import {
  View,
  Text,
  ScrollView,
  RefreshControl,
  ActivityIndicator,
  ActivityIndicatorBase,
} from 'react-native';
import React, { useEffect, useState } from 'react';
import { ItemTaskAggregation } from './ItemTaskAggregation';
import { MyText } from '../UI/MyText';
import apiRequest from '../service/api/api.request';
import filter from '../service/utils/filter';
import state_aggregation from '../service/state/state_aggregation';
import state from '../service/state/state';
import { BtnStyle } from '../UI/buttons/BtnStyle';
import PublicCss from '../../style/PublicCss';
import { truncateForButton } from '../service/utils/text.utils';

export const ListTaskAggregation = ({
  setAgregationListOpen,
  setAgregationNew,
}) => {
  const [tasks, setTasks] = useState(null);
  const [loadingTasks, setLoadingTasks] = useState(false);
  const [listNameDemensions, setListNameDemensions] = useState(null);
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
      // 2. Сброс состояния агрегации
      state_aggregation.resetaggregationCollection();
      state_aggregation.aggregationCollection.task = task.taskid;
      state_aggregation.getDimensions(task);
      setListNameDemensions(state_aggregation.structure_list_aggregation);
    } catch (e) {
      console.error('goTask error', e);
      state.visibleMessageServer(
        false,
        'Ошибка при загрузке задания. Проверьте соединение.',
      );
    }
  };

  const beginAgregation = async lvl => {
    state_aggregation.aggregationCollection.level = lvl;
    const group = await state_aggregation.getInfoThisAggregate(
      state_aggregation.aggregationCollection.task,
    );

    if (!group) {
      state.visibleMessageServer(
        false,
        'Не удалось загрузить задание. Попробуйте ещё раз.',
      );
      return;
    }
    setAgregationListOpen(false);
    setAgregationNew(true);
  };

  const ListDemensionsRender = () => {
    return (
      <View style={PublicCss.styles.containerAgregationTop}>
        <MyText>Выберите уровень агрегации для сборки:</MyText>
        <ScrollView
          contentContainerStyle={{ gap: 10 }}
          keyboardShouldPersistTaps="handled"
          style={{ flexGrow: 1 }}
        >
          {listNameDemensions.map(item => (
            <BtnStyle
              key={item.level}
              title={truncateForButton(item.name, state.wDisplay)}
              onPress={() => beginAgregation(item.level)}
            />
          ))}
          <BtnStyle title="Закрыть" onPress={() => setListNameDemensions(null)} />
        </ScrollView>
      </View>
    );
  };

  const exitList = () => {
    setListNameDemensions(null);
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
        {listNameDemensions === null ? (
          <ScrollView
            // onMomentumScrollEnd={getTasks}
            refreshControl={
              <RefreshControl refreshing={false} onRefresh={getTasks} />
            }
          >
            {/* {loadingTasks ? (
            <ActivityIndicator size="large" color="#00ff00" />
          ) : null} */}
            {tasks.map(task => (
              <ItemTaskAggregation
                task={task}
                key={task.taskid}
                goTask={goTask}
              />
            ))}
          </ScrollView>
        ) : (
          <ListDemensionsRender />
        )}

        <BtnStyle
          style={{ width: state.wDisplay * 0.8 }}
          title="Отсканировать код"
          onPress={exitList}
        />
      </View>
    );
  } else {
    return <MyText>Загрузка</MyText>;
  }
};
