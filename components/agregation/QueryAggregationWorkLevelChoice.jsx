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

export const QueryAggregationWorkLevelChoice = observer(
  ({ onSelect, onCancel }) => {
    const levels = [...(state_aggregation.structure_list_aggregation || [])].sort(
      (a, b) => Number(a.level) - Number(b.level),
    );

    if (!levels.length) {
      return null;
    }

    const ButtonsBlock = () => (
      <>
        {levels.map(pack => (
          <BtnStyle
            key={`work-lvl-${pack.level}`}
            title={truncateForButton(pack.name, state.wDisplay)}
            onPress={() => onSelect(Number(pack.level))}
          />
        ))}
        {onCancel ? <BtnStyle title="Отмена" onPress={onCancel} /> : null}
      </>
    );

    return (
      <View style={[PublicCss.styles.containerAgregation, styles.container]}>
        <BackHandlerComponent />
        <View style={styles.textBlock}>
          <MyText>Какой уровень будем собирать?</MyText>
          <MyText>Выберите упаковку, на которой будет происходить сбор агрегата.</MyText>
        </View>
        {levels.length > 2 ? (
          <ScrollView
            style={styles.buttonsBottom}
            contentContainerStyle={styles.btnContainer}
            keyboardShouldPersistTaps="handled"
          >
            <ButtonsBlock />
          </ScrollView>
        ) : (
          <View style={[styles.buttonsBottom, styles.btnContainer]}>
            <ButtonsBlock />
          </View>
        )}
      </View>
    );
  },
);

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
