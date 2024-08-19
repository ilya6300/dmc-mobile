import React, {useEffect, useState} from 'react';
import QRScan from './components/scanning/QRScan';
import {Setting} from './components/setting/Setting';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {ConteinerApp} from './components/ConteinerApp';
import {Menu} from './components/menu/Menu';

const App = () => {
  const [blackTheme, setBlackTheme] = useState();
  const getStoreData = async (name, value) => {
    console.log(name, await AsyncStorage.getItem(name));
    try {
      if ((await AsyncStorage.getItem(name)) === null) {
        await AsyncStorage.setItem(name, value);
      }
    } catch (e) {
      console.log(e);
    }
  };

  const chekBlackTheme = async () => {
    console.log(
      'chekBlackTheme',
      typeof (await AsyncStorage.getItem('black_theme')),
    );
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
    if (e.id === 1) {
      setScanning(true);
      setSettings(false);
      setLocation('Информация по коду');
    }
    if (e.id === 2) {
      setScanning(false);
      setSettings(true);
      setLocation('Настройки');
    }
    setMenu(false);
  };

  const [menu, setMenu] = useState(true);
  const [location, setLocation] = useState('Настройки');
  const [settings, setSettings] = useState(false);
  const [scanning, setScanning] = useState(false);

  const handlerMenu = () => {
    setMenu(!menu ? true : false);
  };

  return (
    <ConteinerApp
      blackTheme={blackTheme}
      name={location}
      onPress={handlerMenu}
      active={menu}>
      {settings ? <Setting blackTheme={blackTheme} /> : <></>}
      {scanning ? <QRScan /> : <></>}
      {menu ? <Menu selectMenu={selectMenu} /> : <></>}
    </ConteinerApp>
  );
};

export default App;
