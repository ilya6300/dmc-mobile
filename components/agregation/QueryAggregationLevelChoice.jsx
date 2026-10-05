import { View, StyleSheet, ScrollView } from 'react-native';
import React from 'react';
import { observer } from 'mobx-react-lite';
import { MyText } from '../UI/MyText';
import state from '../service/state/state';
import state_aggregation from '../service/state/state_aggregation';
import PublicCss from '../../style/PublicCss';
import { BtnStyle } from '../UI/buttons/BtnStyle';
import { truncateForButton } from '../service/utils/text.utils';
import { BackHandlerComponent } from '../UI/BackHandlerComponent';
import { getStructureByLevel } from './aggregationBuild.utils';

export const QueryAggregationLevelChoice = observer(({ onSelect, onCancel }) => {
  const currentLevel = state_aggregation.aggregationCollection.level;
  const currentPack = getStructureByLevel(
    state_aggregation.structure_list_aggregation,
    currentLevel,
  );
  const nextPack = getStructureByLevel(
    state_aggregation.structure_list_aggregation,
    currentLevel + 1,
  );

  if (!currentPack || !nextPack) {
    return null;
  }

  return (
    <View style={[PublicCss.styles.containerAgregation, styles.container]}>
      <BackHandlerComponent />
      <View style={styles.textBlock}>
        <MyText>
          Выберите упаковку — до какого уровня будет происходить сбор агрегата
        </MyText>
        <MyText>
          «{currentPack.name}» — сбор только текущего уровня. «{nextPack.name}»
          — параллельная сборка текущего уровня и следующего.
        </MyText>
      </View>
      <ScrollView
        style={styles.buttonsBottom}
        contentContainerStyle={styles.btnContainer}
        keyboardShouldPersistTaps="handled"
      >
        <BtnStyle
          title={truncateForButton(currentPack.name, state.wDisplay)}
          onPress={() => onSelect(currentLevel)}
        />
        <BtnStyle
          title={truncateForButton(nextPack.name, state.wDisplay)}
          onPress={() => onSelect(currentLevel + 1)}
        />
        {onCancel ? (
          <BtnStyle title="Отмена" onPress={onCancel} />
        ) : null}
      </ScrollView>
    </View>
  );
});

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  textBlock: {
    gap: 15,
    width: '100%',
  },
  buttonsBottom: {
    width: '100%',
    marginTop: 'auto',
  },
  btnContainer: {
    width: '100%',
    flexDirection: 'column',
    gap: 10,
  },
});
