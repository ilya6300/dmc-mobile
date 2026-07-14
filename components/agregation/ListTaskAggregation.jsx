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

export const ListTaskAggregation = ({ setAgregationListOpen }) => {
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

  const goTask = () => {};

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
