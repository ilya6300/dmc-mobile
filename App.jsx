import React, {useEffect, useState} from 'react';
import DMInfo from './components/scanning/DMInfo';
import {Setting} from './components/setting/Setting';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {ConteinerApp} from './components/ConteinerApp';
import {Menu} from './components/menu/Menu';
import Tasks from './components/tasks/Tasks';
import async_state from './components/service/state/async_state';
import {AgregationStart} from './components/agregation/AgregationStart';
import state from './components/service/state/state';
import {Appearance, Image, StyleSheet, View} from 'react-native';
import logo_load from './android/app/src/icons/logo.jpg';
import {AutoPatch} from './components/service/service_components/AutoPatch';

const App = () => {
  const [headerVisible, setHeaderVisible] = useState(true);
  const [menu, setMenu] = useState(false);
  const [location, setLocation] = useState('Сериализация');
  const [settings, setSettings] = useState(false);
  const [infoDM, setInfoDM] = useState(false);
  const [tasksFlag, setTasksFlag] = useState(true);
  const [agregationFlag, setAgregationFlag] = useState(false);
  const [autoOpenSettings, setAutoOpenSettings] = useState(false);

  useEffect(() => {
    selectMenu('setting');
    setAutoOpenSettings(false);
  }, [autoOpenSettings]);

  // const [blackTheme, setBlackTheme] = useState();
  // const chekBlackTheme = async () => {};

  // const colortheme = Appearance.getColorScheme();

  const [loaded, setLoaded] = useState(false);

  const checkLoad = () => {
    const loadId = setInterval(() => {
      console.log('state.loaded ===> ', async_state._loaded);
      if (async_state._loaded === true) {
        setLoaded(true);
        clearInterval(loadId);
      }
    }, 500);
  };

  useEffect(() => {
    const taimer = checkLoad();
    return () => taimer;
  }, []);

  const getStore = async () => {
    await async_state.checkSettings();
  };

  const movePage = (info, setting, task, agregation, name) => {
    setInfoDM(info);
    setSettings(setting);
    setTasksFlag(task);
    setAgregationFlag(agregation);
    setLocation(name);
  };

  useEffect(() => {
    // if (colortheme === 'light') {
    //   async_state.getStoreData('black_theme', false);
    // } else {
    //   async_state.getStoreData('black_theme', true);
    // }
    getStore();
  }, []);

  const selectMenu = e => {
    console.log(e);
    if (e.event === 'info') {
      movePage(true, false, false, false, 'Информация по коду');
    }
    if (e.event === 'setting') {
      movePage(false, true, false, false, 'Настройки');
    }
    if (e.event === 'tasks') {
      movePage(false, false, true, false, 'Сериализация');
    }
    if (e.event === 'agregation') {
      movePage(false, false, false, true, 'Агрегация');
    }
    setMenu(false);
    state.setBtnCamVisible(true);
  };

  const handlerMenu = () => {
    if (!menu) {
      setMenu(true);
      state.setBtnCamVisible(false);
    } else {
      setMenu(false);
      state.setBtnCamVisible(true);
    }
  };

  if (!loaded) {
    return (
      <View style={styles.loadContainer}>
        <Image style={styles.logo} source={logo_load} />
      </View>
    );
  } else {
    return (
      <View style={styles.loadContainer}>
        <AutoPatch />
        <ConteinerApp
          name={location}
          onPress={handlerMenu}
          active={menu}
          headerVisible={headerVisible}>
          {menu ? <Menu selectMenu={selectMenu} /> : <></>}
          {settings ? (
            <Setting setAutoOpenSettings={setAutoOpenSettings} />
          ) : (
            <></>
          )}
          {infoDM ? <DMInfo /> : <></>}
          {tasksFlag ? <Tasks setHeaderVisible={setHeaderVisible} /> : <></>}
          {agregationFlag ? (
            <AgregationStart
              setHeaderVisible={setHeaderVisible}
              setLocation={setLocation}
            />
          ) : (
            <></>
          )}
        </ConteinerApp>
      </View>
    );
  }
};

export default App;

const styles = StyleSheet.create({
  loadContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  logo: {
    resizeMode: 'center',
  },
});
