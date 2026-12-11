import React, { useEffect, useState, useRef } from 'react';
import DMInfo from './components/scanning/DMInfo';
import { Setting } from './components/setting/Setting';
import { ConteinerApp } from './components/ConteinerApp';
import { Menu } from './components/menu/Menu';
import Tasks from './components/tasks/Tasks';
import async_state from './components/service/state/async_state';
import { AgregationStart } from './components/agregation/AgregationStart';
import { CheckAttach } from './components/agregation/CheckAttach';
import { AggregationSearch } from './components/agregation/AggregationSearch';
import state from './components/service/state/state';
import { AppState, StyleSheet, View } from 'react-native';
import RNFS from 'react-native-fs';
import RePrinting from './components/printing/RePrinting';
import { PrintingAttachments } from './components/printing/PrintingAttachments';
import state_aggregation from './components/service/state/state_aggregation';
import state_template from './components/service/state/state_template';
import state_funcional from './components/service/state/state_funcional';
import { observer } from 'mobx-react-lite';
import { SelectStartPage } from './components/setting/SelectStartPage';
import { DefectComponent } from './components/defect/DefectComponent';
import { RejectProcessing } from './components/reject/RejectProcessing';
import { DebugPage } from './components/debug/DebugPage';
// import { NotFoundLicenging } from './components/error/NotFoundLicenging';
import { SetsStart } from './components/sets/SetsStart';
import state_sets from './components/service/state/state_sets';
import { LoadingPage } from './components/device/LoadingPage';
// import KeepAwake from 'react-native-keep-awake';
import { FileLogger } from 'react-native-file-logger';
import { DiagnosticNet } from './components/device/DiagnosticNet';
import { DiagnosticNet_v2 } from './components/device/DiagnosticNet_v2';
import { WriteOff } from './components/write_off/WriteOff';
import routing from './components/service/routing/routing';
import { Component1C } from './components/1c/Component1C';
import apiRequest from './components/service/api/api.request';
import DeviceInfo from 'react-native-device-info';
import state_version from './components/service/state/state_version';
import state_printing from './components/service/state/state_printing';
import state_task from './components/service/state/state_task';
import { CheckLicensing } from './components/service/service_components/CheckLicensing';

const App = observer(() => {
  const [menu, setMenu] = useState(false);
  const [aggregateMenu, setAggregateMenu] = useState(false);
  const [setsMenu, setSetsMenu] = useState(false);
  const [location, setLocation] = useState('');

  const appState = useRef(AppState.currentState);

  const getStartPage = async () => {
    try {
      if (!async_state._loaded) return;
      if (!async_state.valid_server) {
        state.visibleMessageServer(
          false,
          'Введите адрес сервера, для продложения работы',
        );
        routing.navigate('setting');
        return;
      }

      const pingServer = await apiRequest.testServer();
      if (!pingServer) {
        routing.navigate('diag_net');
        return;
      }

      await apiRequest.serverInfo();

      if (state.subscriptionType === 0) {
        // state.visibleMessageServer(
        //   false,
        //   'Лицензия не найдена!',
        //   'error',
        // );
        return;
      }

      await state_funcional.getStartPageList();

      const page = state_funcional.collectionMenu.find(
        p => p.start_active === true,
      );
      if (page && state.subscriptionType === 1) {
        selectMenu(page);
      }
    } catch (e) {
      console.error(e);
    }
  };

  // Настройка кастомного формата с московским временем
  const moscowTimeFormatter = (level, message) => {
    const now = new Date();
    const moscowTime = new Date(now.getTime() + 3 * 60 * 60 * 1000);
    const timestamp = moscowTime
      .toISOString()
      .replace('T', ' ')
      .substring(0, 19);
    const levelText = ['INFO', 'WARN', 'ERROR'][level - 1] || 'DEBUG';

    return `[${timestamp}] [${levelText}] ${message}`;
  };

  const loggerInit = async () => {
    let intervalSearchFileLog = setInterval(async () => {
      const logID = async_state.log_ID;
      let logPath = `/storage/emulated/0/Download/dmc/log_ver_${logID}_${state_version.version_app}`;

      try {
        // Проверка существования
        const isExist = await RNFS.exists(logPath);
        if (isExist) {
          const files = await RNFS.readDir(logPath).catch(() => []);

          if (files.length !== 0) {
            console.log(
              `Папка c логами найдена, файл найден папка - Download/dmc/log_ver_${logID}_${state_version.version_app}`,
            );

            state.setParameters('setLoggerReady', true);
            clearInterval(intervalSearchFileLog);
          } else {
            async_state.getStoreData('log_ID', Number(logID) + 1);
          }
        } else {
          const newID = Number(logID + 1);
          async_state.getStoreData('log_ID', newID);
          logPath = `/storage/emulated/0/Download/dmc/log_ver_${newID}_${state_version.version_app}`;
        }
        await FileLogger.configure({
          formatter: moscowTimeFormatter,
          maximumFileSize: 1024 * 1024 * 10,
          maximumNumberOfFiles: 10,
          dailyRolling: true,
          logsDirectory: logPath,
        });
      } catch (e) {
        console.error('Ошибка инициализации логирования', e);
      }
    }, 50);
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

  const newApp = async () => {
    await async_state.getStoreData('newApp', false);
    async_state.setParameters('_loaded', true);
    routing.navigate('setting');
  };

  useEffect(() => {
    const init = async () => {
      // 1. Сначала загружаем настройки из памяти (там появится log_ID)
      await async_state.getStoreDataStart('log_ID', 0);

      // 2. Получаем ID устройства
      const deviceInfo = await DeviceInfo.getAndroidId();
      state.setParameters('device_id', deviceInfo);

      // 3. Инициализируем логи (теперь log_ID точно загружен)
      await loggerInit();

      // 4 Задержка
      await new Promise(resolve => setTimeout(resolve, 500));

      // Применяем настройки
      await async_state.checkSettings();

      if (!async_state.valid_server) {
        if (state_template.list_templates === null) {
          state_template.setParameters('list_templates', []);
        }
        state.visibleMessageServer(
          false,
          'Введите адрес сервера, для продолжения работы',
        );
        routing.navigate('setting');
        return;
      }

      // Проверяем доступность сервера до тяжёлых запросов
      await getStartPage();

      const skipInitAfterRouting = routing.pages.some(
        p => (p.path === 'diag_net' || p.path === 'setting') && p.active,
      );
      if (skipInitAfterRouting) {
        return;
      }

      await async_state.loadServerDataAfterSettings();
      await apiRequest.getHandOverClientID();
      await apiRequest.getMarkingOptionsSubInfo();
      await state_printing.getListPrinter();
      await apiRequest.listCrptProductions();
    };
    init();
  }, []);

  useEffect(() => {
    if (async_state._loaded === true) {
      console.log('Настройки подключения:');
      console.log(
        `Адрес сервера ${async_state.server}, сервер редактора этикеток ${async_state.server_editor}, порт сервера ${async_state.port}, порт сервера печати ${async_state.port_print_station}`,
      );
    }
  }, [async_state._loaded]);

  // Новое переключение между страницами
  const selectMenu = e => {
    if (!e) return;
    state.resetStructureDm();
    state_aggregation.clearPendingSearchOpenCode();
    state_aggregation.setTypeAggregation('');
    state_sets.setParameters('type_sets', '');
    if (e.event === 'agregation') {
      return setAggregateMenu(true);
    }
    if (e.event === 'sets') {
      return setSetsMenu(true);
    }
    if (e.event === 'setsExit') {
      return setSetsMenu(false);
    }

    if (e.event === 'agregationExit') {
      return setAggregateMenu(false);
    }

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
    if (e.event === 'setsPatch') {
      state_sets.setParameters('type_sets', 'patch');
    }
    // Сбрасываем счётчики для отбраковки
    state_task.setParameters('counts_task', null);
    state_task.setParameters('counts_task_id', null);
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

  // if (!state.licensing) {
  //   return <NotFoundLicenging />;
  // }
  if (!async_state._loaded) {
    return <LoadingPage />;
  } else if (async_state._loaded && !state_funcional.visible_start_select) {
    return (
      <View style={styles.loadContainer}>
        {/* Блокировка ухода в сон */}
        {/* {!async_state.allow_sleep ? <KeepAwake /> : null} */}

        {/* Новая версия */}
        <ConteinerApp name={location} onPress={handlerMenu} active={menu}>
          {menu ? (
            <Menu
              selectMenu={selectMenu}
              aggregateMenu={aggregateMenu}
              setsMenu={setsMenu}
            />
          ) : null}
          {routing.pages.find(p => p.path === 'setting' && p.active) &&
          !menu ? (
            <Setting />
          ) : null}
          {routing.pages.find(p => p.path === 'info' && p.active) && !menu ? (
            <DMInfo />
          ) : null}
          {routing.pages.find(p => p.path === 'tasks' && p.active) && !menu ? (
            <Tasks />
          ) : null}
          {routing.pages.find(p => p.path === 'printing' && p.active) &&
          !menu ? (
            <RePrinting />
          ) : null}
          {routing.pages.find(p => p.path === 'attachments' && p.active) &&
          !menu ? (
            <PrintingAttachments />
          ) : null}
          {routing.pages.find(
            p =>
              (p.path === 'agregationNew' && p.active) ||
              (p.path === 'agregationPatch' && p.active) ||
              (p.path === 'agregationCheckSpeed' && p.active) ||
              (p.path === 'agregationCheck' && p.active),
          ) && !menu ? (
            <AgregationStart setLocation={setLocation} />
          ) : null}
          {routing.pages.find(p => p.path === 'agregationAttach' && p.active) &&
          !menu ? (
            <CheckAttach />
          ) : null}
          {routing.pages.find(p => p.path === 'agregationSearch' && p.active) &&
          !menu ? (
            <AggregationSearch />
          ) : null}
          {routing.pages.find(
            p =>
              (p.path === 'setsNew' && p.active) ||
              (p.path === 'setsCheck' && p.active) ||
              (p.path === 'setsPatch' && p.active) ||
              (p.path === 'setsExit' && p.active),
          ) && !menu ? (
            <SetsStart setLocation={setLocation} />
          ) : null}
          {routing.pages.find(p => p.path === 'defect' && p.active) && !menu ? (
            <DefectComponent />
          ) : null}
          {routing.pages.find(p => p.path === 'rejectProcess' && p.active) &&
          !menu ? (
            <RejectProcessing />
          ) : null}
          {routing.pages.find(p => p.path === 'debug' && p.active) && !menu ? (
            <DebugPage />
          ) : null}
          {routing.pages.find(p => p.path === 'diag_net' && p.active) &&
          !menu ? (
            // <DiagnosticNet />
            <DiagnosticNet_v2 />
          ) : null}
          {routing.pages.find(p => p.path === 'write_off' && p.active) &&
          !menu ? (
            <WriteOff />
          ) : null}

          {/* {_1c && !menu ? (
            <Component1C setHeaderVisible={setHeaderVisible} />
          ) : (
            null
          )} */}

          {routing.pages.find(p => p.path === '_1с' && p.active) && !menu ? (
            <Component1C />
          ) : null}
        </ConteinerApp>
        {/* Проверка на наличие лицензии каждые 15 минут */}
        <CheckLicensing />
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
  },
});
