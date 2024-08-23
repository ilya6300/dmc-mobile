import {
  View,
  Text,
  ScrollView,
  RefreshControl,
  ActivityIndicator,
} from 'react-native';
import React, {useEffect, useState} from 'react';
import {ItemTasks} from './ItemTasks';
import apiRequest from '../service/api/api.request';

const ListTasks = ({
  tasks,
  loadingTasks,
  tasksPaginations,
  goTask,
  onRefresh,
  refresh,
}) => {
  //   if (loadingTasks) {
  return (
    <ScrollView
      onMomentumScrollEnd={tasksPaginations}
      refreshControl={
        <RefreshControl refreshing={false} onRefresh={onRefresh} />
      }>
      {/* <Text>{countPage}</Text> */}
      {/* <Text> {JSON.stringify(tasks)}</Text> */}
      {tasks.map(task => (
        <ItemTasks task={task} key={task.taskid} goTask={goTask} />
      ))}
      {loadingTasks ? (
        <ActivityIndicator size="large" color="#00ff00" />
      ) : (
        <></>
      )}
    </ScrollView>
  );
  //   }
};

export default ListTasks;
