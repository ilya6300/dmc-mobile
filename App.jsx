import React, {useEffect, useState, useRef} from 'react';
import DMInfo from './components/scanning/DMInfo';
import {Setting} from './components/setting/Setting';
import {ConteinerApp} from './components/ConteinerApp';
import {Menu} from './components/menu/Menu';
import Tasks from './components/tasks/Tasks';
import async_state from './components/service/state/async_state';
import {AgregationStart} from './components/agregation/AgregationStart';
import state from './components/service/state/state';
import {AppState, Image, StyleSheet, View} from 'react-native';
import logo_load from './android/app/src/icons/logo.jpg';
import RePrinting from './components/printing/RePrinting';
import state_aggregation from './components/service/state/state_aggregation';
import state_funcional from './components/service/state/state_funcional';
import {observer} from 'mobx-react-lite';
import {SelectStartPage} from './components/setting/SelectStartPage';
import {DefectComponent} from './components/defect/DefectComponent';
import {DebugPage} from './components/debug/DebugPage';
import {TestComponent} from './components/service/service_components/TestComponent';
import {NotFoundLicenging} from './components/error/NotFoundLicenging';
import {SetsStart} from './components/sets/SetsStart';
import state_sets from './components/service/state/state_sets';
import {Component1C} from './components/1c/Component1C';

const App = observer(() => {
  const [headerVisible, setHeaderVisible] = useState(true);
  const [menu, setMenu] = useState(false);
  const [aggregateMenu, setAggregateMenu] = useState(false);
  const [setsMenu, setSetsMenu] = useState(false);
  const [location, setLocation] = useState('');
  const [settings, setSettings] = useState(false);
  const [infoDM, setInfoDM] = useState(false);
  const [tasksFlag, setTasksFlag] = useState(false);
  const [agregationFlag, setAgregationFlag] = useState(false);
  const [setsFlag, setSetsFlag] = useState(false);
  const [defectFlag, setDefectFlag] = useState(false);
  const [printing, setPrinting] = useState(false);
  const [debug, setDebug] = useState(false);
  const [_1s, set1S] = useState(false);

  const appState = useRef(AppState.currentState);

  const getStartPage = async () => {
    try {
      state_funcional.getStartPageList();
      setTimeout(() => {
        const page = state_funcional.collectionMenu.find(
          p => p.start_active === true,
        );
        if (page) {
          selectMenu(page);
        }
      }, 200);
    } catch (e) {
      console.error(e);
    }
  };

  useEffect(() => {
    try {
      const subscription = AppState.addEventListener('change', nextAppState => {
        if (
          appState.current.match(/inactive|background/) &&
          nextAppState === 'active'
        ) {
          state.setParameters('appActive', true);
        } else {
          state.setParameters('appActive', false);
        }
        appState.current = nextAppState;
      });

      return () => {
        subscription.remove();
      };
    } catch (e) {
      console.error('AppState');
    }
  }, []);

  useEffect(() => {
    getStore();
  }, []);

  const [loaded, setLoaded] = useState(false);

  const checkLoad = () => {
    try {
      const loadId = setInterval(() => {
        getStartPage();
        if (async_state._loaded === true) {
          setLoaded(true);
          clearInterval(loadId);
        }
        console.log('checkLoad');
      }, 250);
    } catch (e) {
      console.error(e);
    }
  };
  useEffect(() => {
    const taimer = checkLoad();
    return () => taimer;
  }, []);

  const getStore = async () => {
    await async_state.checkSettings();
  };

  const movePage = (
    info,
    setting,
    task,
    agregation,
    print,
    defect,
    debug,
    sets,
    __1s,
    name,
  ) => {
    setInfoDM(info);
    setSettings(setting);
    setTasksFlag(task);
    setAgregationFlag(agregation);
    setPrinting(print);
    setDefectFlag(defect);
    setLocation(name);
    setDebug(debug);
    setSetsFlag(sets);
    set1S(__1s);
  };

  const selectMenu = e => {
    state.setParametersStructureDM(null, false);
    state_aggregation.setTypeAggregation('');
    state_sets.setParameters('type_sets', '');
    if (e.event === 'info') {
      movePage(
        true,
        false,
        false,
        false,
        false,
        false,
        false,
        false,
        false,
        'Информация по коду',
      );
    }
    if (e.event === 'setting') {
      movePage(
        false,
        true,
        false,
        false,
        false,
        false,
        false,
        false,
        false,
        'Настройки',
      );
    }
    if (e.event === 'tasks') {
      movePage(
        false,
        false,
        true,
        false,
        false,
        false,
        false,
        false,
        false,
        'Сериализация',
      );
    }
    if (e.event === 'agregation') {
      return setAggregateMenu(true);
    }
    if (e.event === 'defect') {
      movePage(
        false,
        false,
        false,
        false,
        false,
        true,
        false,
        false,
        false,
        'Отбраковка',
      );
    }
    if (e.event === 'printing') {
      movePage(
        false,
        false,
        false,
        false,
        true,
        false,
        false,
        false,
        false,
        'Повтор печати',
      );
    }
    if (e.event === 'agregationExit') {
      return setAggregateMenu(false);
    }
    if (e.event === 'agregationNew') {
      movePage(
        false,
        false,
        false,
        true,
        false,
        false,
        false,
        false,
        false,
        'Сбор агрегата',
      );
      state_aggregation.setTypeAggregation('new');
      setAggregateMenu(false);
    }
    if (e.event === 'agregationPatch') {
      movePage(
        false,
        false,
        false,
        true,
        false,
        false,
        false,
        false,
        false,
        'Изменить агрегат',
      );
      state_aggregation.setTypeAggregation('patch');
      setAggregateMenu(false);
    }
    if (e.event === 'agregationCheck') {
      movePage(
        false,
        false,
        false,
        true,
        false,
        false,
        false,
        false,
        false,
        'Проверить агрегат',
      );
      state_aggregation.setTypeAggregation('check');
      setAggregateMenu(false);
    }
    if (e.event === 'agregationCheckSpeed') {
      movePage(
        false,
        false,
        false,
        true,
        false,
        false,
        false,
        false,
        false,
        'Быстрое изменение',
      );
      state_aggregation.setTypeAggregation('speed');
      setAggregateMenu(false);
    }
    if (e.event === 'debug') {
      movePage(
        false,
        false,
        false,
        false,
        false,
        false,
        true,
        false,
        false,
        'Логирование',
      );
    }
    if (e.event === 'sets') {
      return setSetsMenu(true);
    }
    if (e.event === 'setsNew') {
      state_sets.setParameters('type_sets', 'new');
      movePage(
        false,
        false,
        false,
        false,
        false,
        false,
        false,
        true,
        false,
        'Сбор набора',
      );
    }
    if (e.event === 'setsCheck') {
      state_sets.setParameters('type_sets', 'check');
      movePage(
        false,
        false,
        false,
        false,
        false,
        false,
        false,
        true,
        false,
        'Проверка набора',
      );
    }
    if (e.event === 'setsExit') {
      return setSetsMenu(false);
    }
    if (e.event === 'debug') {
      movePage(
        false,
        false,
        false,
        false,
        false,
        false,
        true,
        false,
        false,
        'Логирование',
      );
    }
    if (e.event === '_1с') {
      movePage(
        false,
        false,
        false,
        false,
        false,
        false,
        false,
        false,
        true,
        'Обмен с 1С',
      );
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

  if (!state.licensing) {
    return <NotFoundLicenging />;
  }
  if (!loaded) {
    return (
      <View style={styles.loadContainer}>
        <Image style={styles.logo} source={logo_load} />
      </View>
    );
  } else if (loaded && !state_funcional.visible_start_select) {
    return (
      <View style={styles.loadContainer}>
        {/* <TestComponent /> */}
        <ConteinerApp
          name={location}
          onPress={handlerMenu}
          active={menu}
          headerVisible={headerVisible}>
          {menu ? (
            <Menu
              selectMenu={selectMenu}
              aggregateMenu={aggregateMenu}
              setsMenu={setsMenu}
            />
          ) : (
            <></>
          )}
          {settings ? <Setting /> : <></>}
          {infoDM ? <DMInfo /> : <></>}
          {tasksFlag ? <Tasks setHeaderVisible={setHeaderVisible} /> : <></>}
          {printing ? <RePrinting /> : <></>}
          {agregationFlag ? (
            <AgregationStart
              setHeaderVisible={setHeaderVisible}
              setLocation={setLocation}
            />
          ) : (
            <></>
          )}
          {defectFlag ? <DefectComponent /> : <></>}
          {debug ? <DebugPage /> : <></>}
          {setsFlag ? (
            <SetsStart
              setHeaderVisible={setHeaderVisible}
              setLocation={setLocation}
            />
          ) : (
            <></>
          )}
          {_1s ? <Component1C setHeaderVisible={setHeaderVisible} /> : <></>}
        </ConteinerApp>
      </View>
    );
  } else {
    return <SelectStartPage selectMenu={selectMenu} />;
  }
});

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
