import { View, StyleSheet, Button, Text } from 'react-native';
import React, { useEffect, useState } from 'react';
import apiRequest from '../service/api/api.request';
import async_state from '../service/state/async_state';
import QRScan from '../scanning/QRScan';
import { GrayInfo } from '../UI/GrayInfo';
import { BroadcastReceiverScaner } from '../scanning/BroadcastReceiverScaner';
import state from '../service/state/state';
import auto_test_state from '../service/state/auto_test_state';
import state_status from '../service/state/state_status';
import state_aggregation from '../service/state/state_aggregation';
import { BtnStyle } from '../UI/buttons/BtnStyle';
import PublicCss from '../../style/PublicCss';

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
  // Автотестирование
  useEffect(() => {
    state_aggregation.setParameters('agregationLoading', false);
    return;
    if (auto_test_state.auto_test && auto_test_state.auto_scan_tasks) {
      auto_test_state.autoTesting(beginAutoSerialization);
    }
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
        return;
      } else if (JSON.stringify(dm) === '{}' || dm === undefined) {
        state.setScanAllowed(true);
        return state_status.writeErrorCode(5, dm_id.dm);
      } else if (dm.status >= 30) {
        state.setScanAllowed(true);
        return state_status.writeErrorCode(11, dm_id.dm);
      } else {
        const task = await apiRequest.getTask(dm.taskid);
        if (task) {
          // Проверка на количество
          if (task.amount === task.count.verified && !task.use_printed_dm) {
            return state_status.writeErrorCode(15, dm_id.dm);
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
            return state_status.writeErrorCode(14, dm_id.dm);
          }
          if (!state_status.status_dm.error) {
            setTask(task);
            setAutoFlag(true);
            setAutoOpenTask(false);
            setSerialization(true);
          }
        }
      }
    } catch (e) {
      state.setScanAllowed(true);
      console.error(e);
    } finally {
      setTimeout(() => {
        if (dmHistory === temp_history) {
          setDmHistory('');
        }
      }, 3000);
    }
  };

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
