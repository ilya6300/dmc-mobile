import { observer } from 'mobx-react-lite';
import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { MyText } from '../UI/MyText';
import state from '../service/state/state';
import state_sets from '../service/state/state_sets';
import { SetInfoListBlockV1 } from './SetInfoListBlockV1';
import { SetInfoListBlockV2 } from './SetInfoListBlockV2';
import async_state from '../service/state/async_state';
import { ParallelBuildParentPanel } from '../agregation/ParallelBuildParentPanel';
import state_aggregation from '../service/state/state_aggregation';

export const SetsInfo = observer(
  ({ message, clsMsg, onPressAssembleParent, disableParentAssemble }) => {
    if (state_sets.setCollection.gtin !== null) {
      return (
        <View style={styles.containerListAgregate}>
          <Text
            style={{ color: clsMsg, height: 40 }}
            numberOfLines={2}
            ellipsizeMode="tail"
          >
            {message.split('').join('\u200B')}
          </Text>
          <MyText
            numberOfLines={2}
            ellipsizeMode="tail"
            style={{
              fontSize: 13,
              textAlign: 'center',
            }}
          >
            {state_sets.setCollection.name}
          </MyText>

          {state_aggregation.isParallelBuildActive() ? (
            <ParallelBuildParentPanel
              variant="sets"
              onPressAssemble={onPressAssembleParent}
              disableAssemble={disableParentAssemble}
            />
          ) : null}
          {!async_state.new_ui_set_info ? (
            <SetInfoListBlockV1 />
          ) : (
            <SetInfoListBlockV2 />
          )}
        </View>
      );
    }
  },
);
const styles = StyleSheet.create({
  containerListAgregate: {
    width: state.wDisplay * 0.96,
  },
});
