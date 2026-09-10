import React, { useEffect, useState } from 'react';
import ListTasks from './ListTasks';
import apiRequest from '../service/api/api.request';
import { Serialization } from './Serialization';
import { TaskStart } from './TaskStart';
import { Button, StyleSheet, View } from 'react-native';
import state from '../service/state/state';
import filter from '../service/utils/filter';
import { useNavigation } from '@react-navigation/native';
import PublicCss from '../../style/PublicCss';
// import {showNavigationBar} from 'react-native-navigation-bar-color';

const Tasks = () => {
  const [task, setTask] = useState(null);
  const [serialization, setSerialization] = useState(false);
  const [tasks, setTasks] = useState([]);
  const [loadingTasks, setLoadingTasks] = useState(true);
  const [countPage, setCountPage] = useState(0);
  const [autoOpenTask, setAutoOpenTask] = useState(true);
  const [autoScanBuffer, setAutoScanBuffer] = useState('');
  const [dmHistory, setDmHistory] = useState('');
  const [autoFlag, setAutoFlag] = useState(false);

  // const navigation = useNavigation();

  const getTasks = async () => {
    try {
      const oldTasks = tasks;
      const res = await apiRequest.getAllTasks(
        countPage + 1,
        8,
        'statuses=6&statuses=7',
        'full',
      );
      if (res.length === 0) {
        return;
      }
      console.log('!oldTasks', oldTasks, res, countPage);
      setTasks(filter.sortBA(oldTasks.concat(res), 'taskid'));
      setCountPage(countPage + 1);
    } catch (e) {
      console.error(e);
    } finally {
      setLoadingTasks(false);
    }
  };

  const onRefresh = async () => {
    try {
      setTask([]);
      setLoadingTasks(true);
      setCountPage(0);
      getStartTasks(0);
    } catch (e) {
      console.error(e);
    }
  };

  const getStartTasks = async count => {
    try {
      const res = await apiRequest.getAllTasks(
        count,
        8,
        'statuses=6&statuses=7',
        'full',
      );
      setTasks(filter.sortBA(res, 'taskid'));
    } catch (e) {
      console.error(e);
    }
  };
  useEffect(() => {
    // showNavigationBar();
    state.setStatusBar(true);
    // setTaskDano(false);
  }, []);

  const tasksPaginations = async () => {
    setLoadingTasks(true);
    getTasks();
  };

  const goTask = e => {
    // Проверка на количество
    if (e.amount === e.count.verified && !e.use_printed_dm) {
      return state.visibleMessageServer(
        true,
        `В задании сериализовано нужное количество КМ`,
      );
    }
    setTask(e);
    setSerialization(true);
  };

  const openListTasks = async () => {
    setCountPage(0);
    const testServer = await apiRequest.testServer();
    if (testServer) {
      setAutoOpenTask(false);
    }
  };

  const openTaskStart = async () => {
    await onRefresh();
    setSerialization(false);
    setAutoOpenTask(true);
  };

  // const [tasksDano, setTaskDano] = useState(false);

  if (!serialization && !autoOpenTask) {
    return (
      <View style={PublicCss.styles.containerTasksList}>
        <Button onPress={openTaskStart} title="Отсканировать марку" />
        <ListTasks
          tasks={tasks}
          loadingTasks={loadingTasks}
          tasksPaginations={tasksPaginations}
          goTask={goTask}
          refresh={loadingTasks}
          onRefresh={onRefresh}
          getStartTasks={getStartTasks}
          countPage={countPage}
        />
      </View>
    );
  } else if (!serialization && autoOpenTask) {
    return (
      <TaskStart
        setAutoScanBuffer={setAutoScanBuffer}
        setAutoOpenTask={setAutoOpenTask}
        setSerialization={setSerialization}
        setTask={setTask}
        dmHistory={dmHistory}
        setDmHistory={setDmHistory}
        setAutoFlag={setAutoFlag}
        openListTasks={openListTasks}
      />
    );
  } else {
    return (
      <Serialization
        // setHeaderVisible={setHeaderVisible}
        task={task}
        setSerialization={setSerialization}
        setTasks={setTasks}
        dmHistory={dmHistory}
        setDmHistory={setDmHistory}
        autoScanBuffer={autoScanBuffer}
        autoFlag={autoFlag}
        setCountPage={setCountPage}
        // setTaskDano={setTaskDano}
        setAutoFlag={setAutoFlag}
        setAutoOpenTask={setAutoOpenTask}
      />
    );
  }
};

export default Tasks;

// const styles = StyleSheet.create({
//   containerTasks: {
//     flex: 1,
//     gap: 5,
//     width: state.wDisplay * 0.9,
//     maxWidth: 350
//   },
// });
