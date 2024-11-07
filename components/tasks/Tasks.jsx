import React, {useEffect, useState} from 'react';
import ListTasks from './ListTasks';
import apiRequest from '../service/api/api.request';
import {Serialization} from './Serialization';
import {TaskStart} from './TaskStart';
import {Button, StyleSheet, View} from 'react-native';
import {showNavigationBar} from 'react-native-navigation-bar-color';
import {ModalMessage} from '../UI/ModalMessage';
import state from '../service/state/state';

const Tasks = ({setHeaderVisible}) => {
  const [task, setTask] = useState(null);
  const [serialization, setSerialization] = useState(false);
  const [tasks, setTasks] = useState([]);
  const [loadingTasks, setLoadingTasks] = useState(true);
  const [countPage, setCountPage] = useState(0);
  const [autoOpenTask, setAutoOpenTask] = useState(true);
  const [autoScanBuffer, setAutoScanBuffer] = useState('');
  const [dmHistory, setDmHistory] = useState('');
  const [autoFlag, setAutoFlag] = useState(false);

  const getTasks = async () => {
    try {
      const oldTasks = tasks;
      const res =
        await apiRequest.getAllTasks(`size=${5}&number=${countPage}&where_filter=WHERE%20tasks.line%20is%20not%20null%20AND%20tasks.status%20in%20(6,%207)
        `);
      if (res.length === 0) {
        return;
      }
      setTasks(oldTasks.concat(res));
      setCountPage(countPage + 1);
    } catch (e) {
      console.error(e);
    } finally {
      setLoadingTasks(false);
    }
  };

  //   const [refresh, setRefreshing] = useState(false);

  const onRefresh = async () => {
    try {
      setLoadingTasks(true);
      getStartTasks();
      setCountPage(0);
    } catch (e) {}
    // finally {
    //   setTimeout(async () => {
    //     // await getTasks();
    //     //   setLoadingTasks(false);
    //     //   setLoadingTasks(true);
    //   }, 2500);
    // }

    // console.log('refreshing');
  };

  const getStartTasks = async () => {
    try {
      const res =
        await apiRequest.getAllTasks(`size=${5}&number=${0}&where_filter=WHERE%20tasks.line%20is%20not%20null%20AND%20tasks.status%20in%20(6,%207)
      `);
      setTasks(res);
      setCountPage(1);
    } catch (e) {
      console.error(e);
    }
  };
  // useEffect(() => {
  //   getStartTasks();
  // }, [countPage === 0]);

  useEffect(() => {
    // if (tasksDano) {
    //   state.visibleMessageServer(true, 'Задание завершено автоматически!');
    // }
    showNavigationBar();
    setTaskDano(false);
  }, []);

  const tasksPaginations = async () => {
    setLoadingTasks(true);
    getTasks();
  };

  const goTask = e => {
    console.log(e);
    setTask(e);
    setSerialization(true);
  };

  const openListTasks = async () => {
    const testServer = await apiRequest.testServer();
    console.log(testServer);
    if (testServer) {
      setAutoOpenTask(false);
    }
  };

  const openTaskStart = () => {
    setSerialization(false);
    setAutoOpenTask(true);
  };

  const [tasksDano, setTaskDano] = useState(false);

  if (!serialization && !autoOpenTask) {
    return (
      <View style={styles.containerTasks}>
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
        setDmHistory={setDmHistory}
        setAutoFlag={setAutoFlag}
        openListTasks={openListTasks}
      />
    );
  } else {
    return (
      <Serialization
        setHeaderVisible={setHeaderVisible}
        task={task}
        setSerialization={setSerialization}
        setTasks={setTasks}
        dmHistory={dmHistory}
        setDmHistory={setDmHistory}
        autoScanBuffer={autoScanBuffer}
        autoFlag={autoFlag}
        setCountPage={setCountPage}
        setTaskDano={setTaskDano}
        setAutoFlag={setAutoFlag}
      />
    );
  }
};

export default Tasks;

const styles = StyleSheet.create({
  containerTasks: {
    flex: 1,
    gap: 20,
  },
});
