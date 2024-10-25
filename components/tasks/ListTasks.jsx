import {ScrollView, RefreshControl, ActivityIndicator} from 'react-native';
import React, {useEffect} from 'react';
import {ItemTasks} from './ItemTasks';

const ListTasks = ({
  tasks,
  loadingTasks,
  tasksPaginations,
  goTask,
  onRefresh,
  getStartTasks,
  countPage,
}) => {
  useEffect(() => {
    console.log(countPage);
    getStartTasks();
  }, []);

  return (
    <ScrollView
      onMomentumScrollEnd={tasksPaginations}
      refreshControl={
        <RefreshControl refreshing={false} onRefresh={onRefresh} />
      }>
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
};

export default ListTasks;
