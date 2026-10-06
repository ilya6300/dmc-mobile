import React from 'react';
import { View } from 'react-native';
import { observer } from 'mobx-react-lite';
import { tasksGreen } from '../../style/var_style';
import state from '../service/state/state';
import state_aggregation from '../service/state/state_aggregation';
import { BtnStyle } from '../UI/buttons/BtnStyle';
import { MyText } from '../UI/MyText';
import { getStructureByLevel } from './aggregationBuild.utils';
import { truncateText, TEXT_LIMIT } from '../service/utils/text.utils';

export const ParallelBuildParentPanel = observer(
  ({ onPressAssemble, disableAssemble }) => {
    const workLevel = state_aggregation.aggregationCollection.level;
    const parentLevel = workLevel + 1;
    const parentPack = getStructureByLevel(
      state_aggregation.structure_list_aggregation,
      parentLevel,
    );

    if (!state_aggregation.isParallelBuildActive() || !parentPack) {
      return null;
    }

    return (
      <View>
        <MyText>
          {truncateText(parentPack.name, TEXT_LIMIT.INLINE)}
        </MyText>
        <MyText>
          <MyText>
            {state_aggregation.aggregationCollection.groupParent.length}
          </MyText>
          {' из '}
          <MyText>{parentPack.size}</MyText>
        </MyText>
        <BtnStyle
          title="Собрать"
          color={tasksGreen}
          style={{ width: state.wDisplay * 0.4 }}
          onPress={onPressAssemble}
          disabled={disableAssemble}
        />
      </View>
    );
  },
);
