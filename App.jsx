import React, {useEffect, useState} from 'react';
import QRScan from './components/scanning/QRScan';
import {Setting} from './components/setting/Setting';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {ConteinerApp} from './components/ConteinerApp';
import {Menu} from './components/menu/Menu';
import Tasks from './components/tasks/Tasks';

const App = () => {
  const [headerVisible, setHeaderVisible] = useState(true);
  const [menu, setMenu] = useState(false);
  const [location, setLocation] = useState('Настройки');
  const [settings, setSettings] = useState(false);
  const [infoDM, setInfoDM] = useState(false);
  const [tasksFlag, setTasksFlag] = useState(true);

  const [blackTheme, setBlackTheme] = useState();
  const getStoreData = async (name, value) => {
    try {
      if ((await AsyncStorage.getItem(name)) === null) {
        await AsyncStorage.setItem(name, value);
      }
    } catch (e) {
      console.log(e);
    }
  };

  const chekBlackTheme = async () => {
    if ((await AsyncStorage.getItem('black_theme')) === 'true') {
      setBlackTheme(true);
    } else {
      setBlackTheme(false);
    }
  };
  useEffect(() => {
    const getStore = async () => {
      console.log('----------------------------------------');
      await getStoreData('server', '10.76.9.107');
      await getStoreData('port', '5566');
      await getStoreData('api_port', 'Не указано');
      await getStoreData('tsd', 'Имя ТСД');
      await getStoreData('control_scan_agrigate', String(true));
      await getStoreData('scan_camera', String(true));
      await getStoreData('auto_camera', String(false));
      await getStoreData('auto_task_complite', String(false));
      await getStoreData('black_theme', String(false));
    };
    chekBlackTheme();
    getStore();
  }, []);

  const selectMenu = e => {
    console.log(e);
    if (e.event === 'info') {
      setInfoDM(true);
      setSettings(false);
      setTasksFlag(false);
      setLocation('Информация по коду');
    }
    if (e.event === 'setting') {
      setInfoDM(false);
      setSettings(true);
      setTasksFlag(false);
      setLocation('Настройки');
    }
    if (e.event === 'tasks') {
      setInfoDM(false);
      setSettings(false);
      setTasksFlag(true);
      setLocation('Задания');
    }
    setMenu(false);
  };

  const handlerMenu = () => {
    setMenu(!menu ? true : false);
  };

  return (
    <ConteinerApp
      blackTheme={blackTheme}
      name={location}
      onPress={handlerMenu}
      active={menu}
      headerVisible={headerVisible}>
      {settings ? <Setting blackTheme={blackTheme} /> : <></>}
      {infoDM ? <QRScan /> : <></>}
      {tasksFlag ? <Tasks setHeaderVisible={setHeaderVisible} /> : <></>}
      {menu ? <Menu selectMenu={selectMenu} /> : <></>}
    </ConteinerApp>
  );
};

export default App;
