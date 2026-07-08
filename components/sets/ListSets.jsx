import { ScrollView, RefreshControl } from 'react-native';
import React, { useEffect, useState } from 'react';
import { observer } from 'mobx-react-lite';
import apiRequest from '../service/api/api.request';
import { ItemSet } from './ItemSet';
import { Loader_v1 } from '../UI/loader/Loader_v1';
import PublicCss from '../../style/PublicCss';

const ListSets = observer(({ assemblySet }) => {
  const [tasks, setTasks] = useState(null);
  const [countPage, setCountPage] = useState(0);

  const getTasks = async () => {
    const res = await apiRequest.getAllTasksSets(countPage);
    if (res) {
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
    setTimeout(async () => {
      await getTasks();
    }, 300);
  }, []);

  if (tasks !== null) {
    return (
      <ScrollView
        onMomentumScrollEnd={getTasks}
        refreshControl={
          <RefreshControl refreshing={false} onRefresh={onRefresh} />
        }
      >
        {tasks.map(t => (
          <ItemSet t={t} key={t.taskid} assemblySet={assemblySet} />
        ))}
      </ScrollView>
    );
  } else {
    return <Loader_v1 />;
  }
});

export default ListSets;
