import { View, StyleSheet, Button, Text } from 'react-native';
import React, { useEffect, useLayoutEffect, useRef } from 'react';
import apiRequest from '../service/api/api.request';
import async_state from '../service/state/async_state';
import QRScan from '../scanning/QRScan';
import { GrayInfo } from '../UI/GrayInfo';
import { BroadcastReceiverScaner } from '../scanning/BroadcastReceiverScaner';
import state from '../service/state/state';
import state_status from '../service/state/state_status';
import state_aggregation from '../service/state/state_aggregation';
import { BtnStyle } from '../UI/buttons/BtnStyle';
import PublicCss from '../../style/PublicCss';
import autoTestStore from '../service/autoTest/store/autoTestStore';
import { SCAN_HANDLER_TASK_START } from '../service/autoTest/utils/constants';

export const TaskStart = ({
  setAutoScanBuffer,
  setAutoOpenTask,
  setSerialization,
  setTask,
  setAutoFlag,
  setDmHistory,
  openListTasks,
  dmHistory,
}) => {
  // const [countPage, setCountPage] = useState(0);
  useEffect(() => {
    state_aggregation.setParameters('agregationLoading', false);
  }, []);

  const beginAutoSerialization = async dm_id => {
    let temp_history = dm_id.dm;
    try {
      // if (!state.scan_allowed) {
      // return;
      // }
      state.setScanAllowed(false);
      const dm = await apiRequest.dmInfo(dm_id.dm);
      setAutoScanBuffer(dm_id);
      setDmHistory(dm_id.dm);
      if (state.server_status !== 200) {
        state.setScanAllowed(true);
        if (__DEV__) {
          autoTestStore.notifyScanError(
            new Error('server_status !== 200'),
          );
        }
        return;
      } else if (JSON.stringify(dm) === '{}' || dm === undefined) {
        state.setScanAllowed(true);
        state_status.writeErrorCode(5, dm_id.dm);
        if (__DEV__) {
          autoTestStore.notifyScanError(
            new Error(state_status.status_dm.message || 'Код не найден'),
          );
        }
        return;
      } else if (dm.status >= 30) {
        state.setScanAllowed(true);
        state_status.writeErrorCode(11, dm_id.dm);
        if (__DEV__) {
          autoTestStore.notifyScanError(
            new Error(state_status.status_dm.message || 'Код уже верифицирован'),
          );
        }
        return;
      } else {
        const task = await apiRequest.getTask(dm.taskid);
        if (task) {
          // Проверка на количество
          if (task.amount === task.count.verified && !task.use_printed_dm) {
            state_status.writeErrorCode(15, dm_id.dm);
            if (__DEV__) {
              autoTestStore.notifyScanError(
                new Error(state_status.status_dm.message || 'Задание заполнено'),
              );
            }
            return;
          }
          // Проверка на статус
          if (
            (task.status !== 6 &&
              task.status !== 7 &&
              !async_state.mode_scan_to_print_status) ||
            (task.status !== 6 &&
              task.status !== 7 &&
              task.status !== 3 &&
              task.status !== 4 &&
              task.status !== 5 &&
              async_state.mode_scan_to_print_status)
          ) {
            state.setScanAllowed(true);
            state_status.writeErrorCode(14, dm_id.dm);
            if (__DEV__) {
              autoTestStore.notifyScanError(
                new Error(state_status.status_dm.message || 'Недопустимый статус задания'),
              );
            }
            return;
          }
          if (!state_status.status_dm.error) {
            setTask(task);
            setAutoFlag(true);
            setAutoOpenTask(false);
            setSerialization(true);
            if (__DEV__) {
              autoTestStore.notifyEnterSerialization();
              autoTestStore.notifyScanComplete();
            }
          } else if (__DEV__) {
            autoTestStore.notifyScanError(
              new Error(state_status.status_dm.message || 'Ошибка входа в сериализацию'),
            );
          }
        }
      }
    } catch (e) {
      state.setScanAllowed(true);
      console.error(e);
      if (__DEV__) {
        autoTestStore.notifyScanError(e);
      }
    } finally {
      setTimeout(() => {
        if (dmHistory === temp_history) {
          setDmHistory('');
        }
      }, 3000);
    }
  };

  const beginAutoSerializationRef = useRef(beginAutoSerialization);
  beginAutoSerializationRef.current = beginAutoSerialization;

  useLayoutEffect(() => {
    if (!__DEV__) {
      return undefined;
    }
    const scanHandler = dm_id => beginAutoSerializationRef.current(dm_id);
    autoTestStore.registerScanHandler(scanHandler, SCAN_HANDLER_TASK_START);
    autoTestStore.setSerializationPhase('taskStart');
    return () => {
      autoTestStore.unregisterScanHandler();
    };
  }, []);

  return (
    <View style={PublicCss.styles.containerAgregation}>
      {async_state.scan_camera ? (
        <View style={styles.containerScaner}>
          <QRScan scanFunc={beginAutoSerialization}>
            <Text style={styles.infoText}>
              Отсканируйте код маркировки или выберите задание из списка для
              начала сериализации
            </Text>
          </QRScan>
        </View>
      ) : (
        <View style={styles.containerScaner}>
          <BroadcastReceiverScaner scanFunc={beginAutoSerialization} />
          <GrayInfo
            text="Отсканируйте код маркировки или выберите задание из списка для начала
            сериализации"
          />
        </View>
      )}
      <BtnStyle
        title="Выбрать задание из списка"
        style={{ width: state.wDisplay * 0.8 }}
        onPress={openListTasks}
        // color="#c9c0c0"
      />
      {/* <Button onPress={openListTasks} title="Выбрать задание из списка" /> */}
    </View>
  );
};

const styles = StyleSheet.create({
  containerSerialization: {
    // flex: 1,
    height: state.hDisplay * 0.75,
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
  },
  containerScaner: {
    flex: 1,
    // alignItems: 'center',
    // justifyContent: 'center',
  },
  infoText: {
    color: 'white',
    backgroundColor: async_state.scan_camera ? '#00000030' : 'none',
    padding: 5,
    borderRadius: 8,
    fontSize: 22,
    marginTop: 25,
  },
});
