import { View, Text } from 'react-native';
import React, { useEffect } from 'react';
import { MyText } from '../UI/MyText';
import { observer } from 'mobx-react-lite';
import state_aggregation from '../service/state/state_aggregation';
import state_task from '../service/state/state_task';
import async_state from '../service/state/async_state';
import { mastBlue } from '../../style/var_style';

const POLL_INTERVAL_MS = 10000;

const isValidTaskId = taskId =>
  taskId != null && taskId !== '' && Number(taskId) > 0;

// отображение счётчиков
export const RenderCount = observer(() => {
  const taskId = state_aggregation.aggregationCollection.task;
  const showCounters = async_state.visible_count_view && isValidTaskId(taskId);

  useEffect(() => {
    if (!showCounters) {
      return;
    }

    const refreshCounts = () => {
      state_task.createStructureCounts(taskId);
    };

    refreshCounts();
    const intervalId = setInterval(refreshCounts, POLL_INTERVAL_MS);
    return () => clearInterval(intervalId);
  }, [showCounters, taskId]);

  if (
    !async_state.visible_count_view ||
    state_task.counts_task === null ||
    state_task.counts_task.length === 0
  ) {
    return null;
  }

  const displayTaskId =
    state_task.counts_task_id ??
    (typeof taskId === 'number' || typeof taskId === 'string'
      ? taskId
      : taskId?.taskid);

  return (
    <View>
      <MyText>Отбраковано в задание: {displayTaskId}</MyText>
      {state_task.counts_task.map(item => (
        <MyText key={item.name}>
          {item.name}: <Text style={{ color: mastBlue }}>{item.count}</Text>
        </MyText>
      ))}
    </View>
  );
});
