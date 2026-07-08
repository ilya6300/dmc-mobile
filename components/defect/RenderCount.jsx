import { View, Text, StyleSheet, Button } from 'react-native';
import React, { useState } from 'react';
import { MyText } from '../UI/MyText';
import { observer } from 'mobx-react-lite';
import state from '../service/state/state';
import state_aggregation from '../service/state/state_aggregation';
import state_task from '../service/state/state_task';
import async_state from '../service/state/async_state';
import { mastBlue } from '../../style/var_style';
// отображение счётчиков
export const RenderCount = observer(() => {
  if (
    async_state.visible_count_view &&
    state_task.counts_task !== null &&
    state_task.counts_task.length > 0
  ) {
    return (
      <View>
        <MyText>
          Отбраковано в задание: {state_aggregation.aggregationCollection.task}
        </MyText>
        {state_task.counts_task.map(item => (
          <MyText>
            {item.name}: <Text style={{ color: mastBlue }}>{item.count}</Text>
          </MyText>
        ))}
      </View>
    );
  }
});
