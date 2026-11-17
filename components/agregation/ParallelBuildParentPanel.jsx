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
import PublicCss from '../../style/PublicCss';

/** Блок parallel L+1: счётчик groupParent и кнопка неполной сборки parent. */
export const ParallelBuildParentPanel = observer(
  ({ onPressAssemble, disableAssemble, variant = 'aggregate' }) => {
    const workLevel = state_aggregation.aggregationCollection.level;
    const parentLevel = workLevel + 1;
    const parentPack = getStructureByLevel(
      state_aggregation.structure_list_aggregation,
      parentLevel,
    );

    if (!state_aggregation.isParallelBuildActive() || !parentPack) {
      return null;
    }

    const filled = state_aggregation.aggregationCollection.groupParent.length;

    return (
      <View
        style={[
          { width: '100%', marginTop: variant === 'sets' ? 8 : 0 },
          PublicCss.styles.btnContainer_sb,
        ]}
      >
        <View>
          <MyText>{truncateText(parentPack.name, TEXT_LIMIT.INLINE)}</MyText>
          <MyText>
            <MyText>{filled}</MyText>
            {' из '}
            <MyText>{parentPack.size}</MyText>
          </MyText>
        </View>
        <BtnStyle
          title="Собрать"
          color={tasksGreen}
          style={{ width: state.wDisplay * 0.4, marginTop: 6 }}
          onPress={() => {
            console.log(
              `Агрегация: параллельная сборка родителя, уровень - ${parentLevel}, заполнено ${filled} из ${parentPack.size}`,
            );
            onPressAssemble?.();
          }}
          disabled={disableAssemble}
        />
      </View>
    );
  },
);
