import {View, Text, ScrollView, RefreshControl} from 'react-native';
import React, {useEffect, useState} from 'react';
import {observer} from 'mobx-react-lite';
import apiRequest from '../service/api/api.request';
import {ItemSet} from './ItemSet';

const ListSets = observer(({assemblySet}) => {
  const [tasks, setTasks] = useState(null);
  const [countPage, setCountPage] = useState(0);

  const getTasks = async () => {
    console.log('ListSets');
    const res = await apiRequest.getAllTasksSets(countPage);
    if (res) {
      console.log(res);
      if (countPage === 0) {
        setTasks(res);
      } else {
        const oldTasks = tasks;
        setTasks(oldTasks.concat(res));
      }
      setCountPage(countPage + 1);
    }
  };

  const onRefresh = async () => {
    const res = await apiRequest.getAllTasksSets(0);
    if (res) {
      setTasks(res);
      setCountPage(0);
    }
  };

  useEffect(() => {
    getTasks();
  }, []);

  if (tasks !== null) {
    return (
      <ScrollView
        onMomentumScrollEnd={getTasks}
        refreshControl={
          <RefreshControl refreshing={false} onRefresh={onRefresh} />
        }>
        {tasks.map(t => (
          <ItemSet t={t} key={t.taskid} assemblySet={assemblySet} />
        ))}
      </ScrollView>
    );
  }
});

export default ListSets;
