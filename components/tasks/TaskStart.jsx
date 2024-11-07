import {View, StyleSheet, Button, Text, Image} from 'react-native';
import React from 'react';
import apiRequest from '../service/api/api.request';
import async_state from '../service/state/async_state';
import QRScan from '../scanning/QRScan';
import {GrayInfo} from '../UI/GrayInfo';
import {BroadcastReceiverScaner} from '../scanning/BroadcastReceiverScaner';
import state from '../service/state/state';

export const TaskStart = ({
  setAutoScanBuffer,
  setAutoOpenTask,
  setSerialization,
  setTask,
  setAutoFlag,
  setDmHistory,
  openListTasks,
}) => {
  const beginAutoSerialization = async dm_id => {
    try {
      const dm = await apiRequest.dmInfo(dm_id);
      setAutoScanBuffer(dm_id);
      setDmHistory(dm_id);

      if (state.server_status !== 200) {
        return;
      }
      if (JSON.stringify(dm) === '{}') {
        return state.visibleMessageServer(
          true,
          `КМ "${dm_id}" - отсутствует в базе!`,
        );
      }
      console.log('dm.status', dm.status);
      if (dm.status > 30) {
        return state.visibleMessageServer(
          true,
          `КМ "${dm_id}" уже сериализован`,
        );
      }
      const task = await apiRequest.getTask(dm.taskid);
      setTask(task);
      setAutoFlag(true);
    } catch (e) {
      console.error(e);
    } finally {
      setAutoOpenTask(false);
      setSerialization(true);
    }
  };

  return (
    <View style={styles.containerSerialization}>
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
      <Button onPress={openListTasks} title="Выбрать задание из списка" />
    </View>
  );
};

const styles = StyleSheet.create({
  containerSerialization: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
  },
  containerScaner: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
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
