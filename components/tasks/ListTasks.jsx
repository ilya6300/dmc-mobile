import {ScrollView, RefreshControl, ActivityIndicator} from 'react-native';
import React, {useEffect} from 'react';
import {ItemTasks} from './ItemTasks';
import {observer} from 'mobx-react-lite';

const ListTasks = observer(
  ({
    tasks,
    loadingTasks,
    tasksPaginations,
    goTask,
    onRefresh,
    getStartTasks,
    countPage,
  }) => {
    useEffect(() => {
      console.log('tasks.length', tasks.length);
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
        {loadingTasks && tasks.length > 2 ? (
          <ActivityIndicator size="large" color="#00ff00" />
        ) : (
          <></>
        )}
      </ScrollView>
    );
  },
);

export default ListTasks;
