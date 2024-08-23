import React, {useEffect, useState} from 'react';
import ListTasks from './ListTasks';
import apiRequest from '../service/api/api.request';
import {Serialization} from './Serialization';
import {TaskStart} from './TaskStart';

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
      const res = await apiRequest.getAllTasks(5, countPage);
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
      setTasks([]);
      setLoadingTasks(true);
      setCountPage(0);
    } catch (e) {
    } finally {
      setTimeout(async () => {
        // await getTasks();
        //   setLoadingTasks(false);
        //   setLoadingTasks(true);
      }, 2500);
    }

    // console.log('refreshing');
  };

  const getStartTasks = async () => {
    try {
      await getTasks();
    } catch (e) {
      console.error(e);
    }
  };
  useEffect(() => {
    getStartTasks();
  }, [countPage === 0]);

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
    setAutoOpenTask(false);
  };

  if (!serialization && !autoOpenTask) {
    return (
      <ListTasks
        tasks={tasks}
        loadingTasks={loadingTasks}
        tasksPaginations={tasksPaginations}
        goTask={goTask}
        refresh={loadingTasks}
        onRefresh={onRefresh}
      />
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
      />
    );
  }
};

export default Tasks;
