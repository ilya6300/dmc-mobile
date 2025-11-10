import React, { useEffect, useState, useRef } from 'react';
import DMInfo from './components/scanning/DMInfo';
import { Setting } from './components/setting/Setting';
import { ConteinerApp } from './components/ConteinerApp';
import { Menu } from './components/menu/Menu';
import Tasks from './components/tasks/Tasks';
import async_state from './components/service/state/async_state';
import { AgregationStart } from './components/agregation/AgregationStart';
import state from './components/service/state/state';
import { AppState, Image, StyleSheet, View } from 'react-native';
import logo_load from './android/app/src/icons/logo.jpg';
import RePrinting from './components/printing/RePrinting';
import { PrintingAttachments } from './components/printing/PrintingAttachments';
import state_aggregation from './components/service/state/state_aggregation';
import state_funcional from './components/service/state/state_funcional';
import { observer } from 'mobx-react-lite';
import { SelectStartPage } from './components/setting/SelectStartPage';
import { DefectComponent } from './components/defect/DefectComponent';
import { DebugPage } from './components/debug/DebugPage';
import { TestComponent } from './components/service/autoTest/TestComponent';
import { NotFoundLicenging } from './components/error/NotFoundLicenging';
import { SetsStart } from './components/sets/SetsStart';
import state_sets from './components/service/state/state_sets';

// import KeepAwake from 'react-native-keep-awake';
import { FileLogger, Logger, LogLevel } from 'react-native-file-logger';
import { DiagnosticNet } from './components/device/DiagnosticNet';
import routing from './components/service/routing/routing';
import { Component1C } from './components/1c/Component1C';

const App = observer(() => {
  // const [headerVisible, setHeaderVisible] = useState(true);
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

  const [diagNet, setDiagNet] = useState(false);
  const [page, setPage] = useState('');

  // Логирование react-native-file-logger
  // Настройка кастомного формата с московским временем
  const moscowTimeFormatter = (level, message, context) => {
    const now = new Date();
    const moscowTime = new Date(now.getTime() + 3 * 60 * 60 * 1000);
    const timestamp = moscowTime
      .toISOString()
      .replace('T', ' ')
      .substring(0, 19);
    const levelText = ['INFO', 'WARN', 'ERROR'][level - 1] || 'DEBUG';

    return `[${timestamp}] [${levelText}] ${message}`;
  };

  // Инициализация с кастомным форматером
  FileLogger.configure({
    formatter: moscowTimeFormatter,
    maximumFileSize: 1024 * 1024 * 10,
    maximumNumberOfFiles: 10,
    dailyRolling: true,
    logsDirectory: '/sdcard/Download/dmc/logs',
  });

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
          console.log('page', page);
          selectMenu(page);
          setPage(page.event);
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
          console.log('Приложение запущено');
          state.setParameters('appActive', true);
        } else {
          console.log(
            'Приложение свёрнуто, отправлено работать в фоновом режиме',
          );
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

  // const movePage = async (
  //   info,
  //   setting,
  //   task,
  //   agregation,
  //   print,
  //   defect,
  //   debug,
  //   sets,

  //   diag_net,

  //   __1s,

  //   name,
  // ) => {
  //   setInfoDM(info);
  //   setSettings(setting);
  //   setTasksFlag(task);
  //   setAgregationFlag(agregation);
  //   setPrinting(print);
  //   setDefectFlag(defect);
  //   setLocation(name);
  //   setDebug(debug);
  //   setSetsFlag(sets);

  //   setDiagNet(diag_net);
  //   console.log(`Переход на ${name}`);

  //   set1S(__1s);
  // };

  // Старое переключение между страницами
  // const selectMenu = e => {
  //   if (!e) return;
  //   state.setParametersStructureDM(null, false);
  //   state_aggregation.setTypeAggregation('');
  //   state_sets.setParameters('type_sets', '');
  //   if (e.event === 'info') {
  //     movePage(
  //       true,
  //       false,
  //       false,
  //       false,
  //       false,
  //       false,
  //       false,
  //       false,
  //       false,
  //       false,
  //       'Информация по коду',
  //     );
  //   }
  //   if (e.event === 'setting') {
  //     movePage(
  //       false,
  //       true,
  //       false,
  //       false,
  //       false,
  //       false,
  //       false,
  //       false,
  //       false,
  //       false,
  //       'Настройки',
  //     );
  //   }
  //   if (e.event === 'tasks') {
  //     movePage(
  //       false,
  //       false,
  //       true,
  //       false,
  //       false,
  //       false,
  //       false,
  //       false,
  //       false,
  //       false,
  //       'Сериализация',
  //     );
  //   }
  //   if (e.event === 'agregation') {
  //     return setAggregateMenu(true);
  //   }
  //   if (e.event === 'defect') {
  //     movePage(
  //       false,
  //       false,
  //       false,
  //       false,
  //       false,
  //       true,
  //       false,
  //       false,
  //       false,
  //       false,
  //       'Отбраковка',
  //     );
  //   }
  //   if (e.event === 'printing') {
  //     movePage(
  //       false,
  //       false,
  //       false,
  //       false,
  //       true,
  //       false,
  //       false,
  //       false,
  //       false,
  //       false,
  //       'Повтор печати',
  //     );
  //   }
  //   if (e.event === 'agregationExit') {
  //     return setAggregateMenu(false);
  //   }
  //   if (e.event === 'agregationNew') {
  //     movePage(
  //       false,
  //       false,
  //       false,
  //       true,
  //       false,
  //       false,
  //       false,
  //       false,
  //       false,
  //       false,
  //       'Сбор агрегата',
  //     );
  //     state_aggregation.setTypeAggregation('new');
  //     setAggregateMenu(false);
  //   }
  //   if (e.event === 'agregationPatch') {
  //     movePage(
  //       false,
  //       false,
  //       false,
  //       true,
  //       false,
  //       false,
  //       false,
  //       false,
  //       false,
  //       false,
  //       'Изменить агрегат',
  //     );
  //     state_aggregation.setTypeAggregation('patch');
  //     setAggregateMenu(false);
  //   }
  //   if (e.event === 'agregationCheck') {
  //     movePage(
  //       false,
  //       false,
  //       false,
  //       true,
  //       false,
  //       false,
  //       false,
  //       false,
  //       false,
  //       false,
  //       'Проверить агрегат',
  //     );
  //     state_aggregation.setTypeAggregation('check');
  //     setAggregateMenu(false);
  //   }
  //   if (e.event === 'agregationCheckSpeed') {
  //     movePage(
  //       false,
  //       false,
  //       false,
  //       true,
  //       false,
  //       false,
  //       false,
  //       false,
  //       false,
  //       false,
  //       'Быстрое изменение',
  //     );
  //     state_aggregation.setTypeAggregation('speed');
  //     setAggregateMenu(false);
  //   }
  //   if (e.event === 'debug') {
  //     movePage(
  //       false,
  //       false,
  //       false,
  //       false,
  //       false,
  //       false,
  //       true,
  //       false,
  //       false,
  //       false,
  //       'Логирование',
  //     );
  //   }
  //   if (e.event === 'sets') {
  //     return setSetsMenu(true);
  //   }
  //   if (e.event === 'setsNew') {
  //     state_sets.setParameters('type_sets', 'new');
  //     movePage(
  //       false,
  //       false,
  //       false,
  //       false,
  //       false,
  //       false,
  //       false,
  //       true,
  //       false,
  //       false,
  //       'Сбор набора',
  //     );
  //   }
  //   if (e.event === 'setsCheck') {
  //     state_sets.setParameters('type_sets', 'check');
  //     movePage(
  //       false,
  //       false,
  //       false,
  //       false,
  //       false,
  //       false,
  //       false,
  //       true,
  //       false,
  //       false,
  //       'Проверка набора',
  //     );
  //   }
  //   if (e.event === 'setsExit') {
  //     return setSetsMenu(false);
  //   }
  //   if (e.event === 'debug') {
  //     movePage(
  //       false,
  //       false,
  //       false,
  //       false,
  //       false,
  //       false,
  //       true,
  //       false,
  //       false,
  //       false,
  //       'Логирование',
  //     );
  //   }

  //   if (e.event === 'diag_net') {
  //     movePage(
  //       false,
  //       false,
  //       false,
  //       false,
  //       false,
  //       false,
  //       false,
  //       false,
  //       true,
  //       false,
  //       'Диагностика сети',

  //       // 'Обмен с 1С',
  //     );
  //   }
  //   if (e.event === '_1с') {
  //     movePage(
  //       false,
  //       false,
  //       false,
  //       false,
  //       false,
  //       false,
  //       false,
  //       false,
  //       false,
  //       true,
  //       // 'Диагностика сети',

  //       'Обмен с 1С',
  //     );
  //   }
  //   setMenu(false);
  //   state.setBtnCamVisible(true);
  // };
  // Новое переключение между страницами
  const selectMenu = e => {
    if (!e) return;
    state.setParametersStructureDM(null, false);
    state_aggregation.setTypeAggregation('');
    state_sets.setParameters('type_sets', '');
    // if (e.event === 'info') {
    //   movePage(
    //     true,
    //     false,
    //     false,
    //     false,
    //     false,
    //     false,
    //     false,
    //     false,
    //     false,
    //     false,
    //     'Информация по коду',
    //   );
    // }
    // if (e.event === 'setting') {
    //   movePage(
    //     false,
    //     true,
    //     false,
    //     false,
    //     false,
    //     false,
    //     false,
    //     false,
    //     false,
    //     false,
    //     'Настройки',
    //   );
    // }
    // if (e.event === 'tasks') {
    //   movePage(
    //     false,
    //     false,
    //     true,
    //     false,
    //     false,
    //     false,
    //     false,
    //     false,
    //     false,
    //     false,
    //     'Сериализация',
    //   );
    // }
    if (e.event === 'agregation') {
      return setAggregateMenu(true);
    }
    // if (e.event === 'defect') {
    //   movePage(
    //     false,
    //     false,
    //     false,
    //     false,
    //     false,
    //     true,
    //     false,
    //     false,
    //     false,
    //     false,
    //     'Отбраковка',
    //   );
    // }
    // if (e.event === 'printing') {
    //   movePage(
    //     false,
    //     false,
    //     false,
    //     false,
    //     true,
    //     false,
    //     false,
    //     false,
    //     false,
    //     false,
    //     'Повтор печати',
    //   );
    // }
    if (e.event === 'agregationExit') {
      return setAggregateMenu(false);
    }
    // if (e.event === 'agregationNew') {
    //   movePage(
    //     false,
    //     false,
    //     false,
    //     true,
    //     false,
    //     false,
    //     false,
    //     false,
    //     false,
    //     false,
    //     'Сбор агрегата',
    //   );
    //   state_aggregation.setTypeAggregation('new');
    //   setAggregateMenu(false);
    // }
    // if (e.event === 'agregationPatch') {
    //   movePage(
    //     false,
    //     false,
    //     false,
    //     true,
    //     false,
    //     false,
    //     false,
    //     false,
    //     false,
    //     false,
    //     'Изменить агрегат',
    //   );
    //   state_aggregation.setTypeAggregation('patch');
    //   setAggregateMenu(false);
    // }
    // if (e.event === 'agregationCheck') {
    //   movePage(
    //     false,
    //     false,
    //     false,
    //     true,
    //     false,
    //     false,
    //     false,
    //     false,
    //     false,
    //     false,
    //     'Проверить агрегат',
    //   );
    //   state_aggregation.setTypeAggregation('check');
    //   setAggregateMenu(false);
    // }
    // if (e.event === 'agregationCheckSpeed') {
    //   movePage(
    //     false,
    //     false,
    //     false,
    //     true,
    //     false,
    //     false,
    //     false,
    //     false,
    //     false,
    //     false,
    //     'Быстрое изменение',
    //   );
    //   state_aggregation.setTypeAggregation('speed');
    //   setAggregateMenu(false);
    // }
    // if (e.event === 'debug') {
    //   movePage(
    //     false,
    //     false,
    //     false,
    //     false,
    //     false,
    //     false,
    //     true,
    //     false,
    //     false,
    //     false,
    //     'Логирование',
    //   );
    // }
    // if (e.event === 'sets') {
    //   return setSetsMenu(true);
    // }
    // if (e.event === 'setsNew') {
    //   state_sets.setParameters('type_sets', 'new');
    //   movePage(
    //     false,
    //     false,
    //     false,
    //     false,
    //     false,
    //     false,
    //     false,
    //     true,
    //     false,
    //     false,
    //     'Сбор набора',
    //   );
    // }
    // if (e.event === 'setsCheck') {
    //   state_sets.setParameters('type_sets', 'check');
    //   movePage(
    //     false,
    //     false,
    //     false,
    //     false,
    //     false,
    //     false,
    //     false,
    //     true,
    //     false,
    //     false,
    //     'Проверка набора',
    //   );
    // }
    // if (e.event === 'setsExit') {
    //   return setSetsMenu(false);
    // }
    // if (e.event === 'debug') {
    //   movePage(
    //     false,
    //     false,
    //     false,
    //     false,
    //     false,
    //     false,
    //     true,
    //     false,
    //     false,
    //     false,
    //     'Логирование',
    //   );
    // }

    // if (e.event === 'diag_net') {
    //   movePage(
    //     false,
    //     false,
    //     false,
    //     false,
    //     false,
    //     false,
    //     false,
    //     false,
    //     true,
    //     false,
    //     'Диагностика сети',

    //     // 'Обмен с 1С',
    //   );
    // }
    // if (e.event === '_1с') {
    //   movePage(
    //     false,
    //     false,
    //     false,
    //     false,
    //     false,
    //     false,
    //     false,
    //     false,
    //     false,
    //     true,
    //     // 'Диагностика сети',

    //     'Обмен с 1С',
    //   );
    // }
    if (e.event === 'agregationNew') {
      state_aggregation.setTypeAggregation('new');
    }
    if (e.event === 'agregationCheck') {
      state_aggregation.setTypeAggregation('check');
    }
    if (e.event === 'agregationPatch') {
      state_aggregation.setTypeAggregation('patch');
    }
    if (e.event === 'agregationCheckSpeed') {
      state_aggregation.setTypeAggregation('speed');
    }
    if (e.event === 'setsNew') {
      state_sets.setParameters('type_sets', 'new');
    }
    if (e.event === 'setsCheck') {
      state_sets.setParameters('type_sets', 'check');
    }
    routing.navigate(e.event);
    setSetsMenu(false);
    setAggregateMenu(false);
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
        {/* Блокировка ухода в сон */}
        {/* {!async_state.allow_sleep ? <KeepAwake /> : <></>} */}
        {/* Старая версия */}
        {/* <ConteinerApp
          name={location}
          onPress={handlerMenu}
          active={menu}
        >
          {menu ? (
            <Menu
              selectMenu={selectMenu}
              aggregateMenu={aggregateMenu}
              setsMenu={setsMenu}
            />
          ) : (
            <></>
          )}
          {settings && !menu ? <Setting /> : <></>}
          {infoDM && !menu ? <DMInfo /> : <></>}
          {tasksFlag && !menu ? <Tasks /> : <></>}
          {printing && !menu ? <RePrinting /> : <></>}
          {agregationFlag && !menu ? (
            <AgregationStart setLocation={setLocation} />
          ) : (
            <></>
          )}
          {defectFlag && !menu ? <DefectComponent /> : <></>}
          {debug && !menu ? <DebugPage /> : <></>}
          {diagNet && !menu ? <DiagnosticNet /> : <></>}
          {setsFlag && !menu ? <SetsStart setLocation={setLocation} /> : <></>}
          {_1s && !menu ? (
            <Component1C setHeaderVisible={setHeaderVisible} />
          ) : (
            <></>
          )}
        </ConteinerApp> */}
        {/* Новая версия */}
        <ConteinerApp name={location} onPress={handlerMenu} active={menu}>
          {menu ? (
            <Menu
              selectMenu={selectMenu}
              aggregateMenu={aggregateMenu}
              setsMenu={setsMenu}
            />
          ) : (
            <></>
          )}
          {routing.pages.find(p => p.path === 'setting' && p.active) &&
          !menu ? (
            <Setting />
          ) : (
            <></>
          )}
          {routing.pages.find(p => p.path === 'info' && p.active) && !menu ? (
            <DMInfo />
          ) : (
            <></>
          )}
          {routing.pages.find(p => p.path === 'tasks' && p.active) && !menu ? (
            <Tasks />
          ) : (
            <></>
          )}
          {routing.pages.find(p => p.path === 'printing' && p.active) &&
          !menu ? (
            <RePrinting />
          ) : (
            <></>
          )}
          {routing.pages.find(p => p.path === 'attachments' && p.active) &&
          !menu ? (
            <PrintingAttachments />
          ) : (
            <></>
          )}
          {routing.pages.find(
            p =>
              (p.path === 'agregationNew' && p.active) ||
              (p.path === 'agregationPatch' && p.active) ||
              (p.path === 'agregationCheckSpeed' && p.active) ||
              (p.path === 'agregationCheck' && p.active),
          ) && !menu ? (
            <AgregationStart setLocation={setLocation} />
          ) : (
            <></>
          )}
          {routing.pages.find(p => p.path === 'defect' && p.active) && !menu ? (
            <DefectComponent />
          ) : (
            <></>
          )}
          {routing.pages.find(p => p.path === 'debug' && p.active) && !menu ? (
            <DebugPage />
          ) : (
            <></>
          )}
          {routing.pages.find(p => p.path === 'diag_net' && p.active) &&
          !menu ? (
            <DiagnosticNet />
          ) : (
            <></>
          )}
          {routing.pages.find(p => p.path === 'setsNew' && p.active) &&
          !menu ? (
            <SetsStart setLocation={setLocation} />
          ) : (
            <></>
          )}
          {_1s && !menu ? (
            <Component1C setHeaderVisible={setHeaderVisible} />
          ) : (
            <></>
          )}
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
