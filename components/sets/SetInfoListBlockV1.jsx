import { View, Text, ScrollView, StyleSheet } from 'react-native';
import React from 'react';
import PublicCss from '../../style/PublicCss';
import { ProgressBarSeccess } from '../UI/ProgressBarSeccess';
import { ItemCheckDm } from '../agregation/ItemCheckDm';
import async_state from '../service/state/async_state';
import state_aggregation from '../service/state/state_aggregation';
import { observer } from 'mobx-react-lite';
import state_sets from '../service/state/state_sets';
import state from '../service/state/state';
import { MyText } from '../UI/MyText';

export const SetInfoListBlockV1 = observer(() => {
  const styles = StyleSheet.create({
    listCode: {
      height:
        state_sets.type_sets === 'new'
          ? state.hDisplay *
            (state_aggregation.isParallelBuildActive() ? 0.26 : 0.32)
          : state.hDisplay * 0.45,
    },
    listProduct: {
      height:
        state.hDisplay *
        (state_aggregation.isParallelBuildActive() ? 0.18 : 0.23),
    },
  });

  return (
    <>
      <ScrollView style={styles.listProduct}>
        {state_sets.type_sets !== 'new' ||
        state_sets.setCollection.counter !== state_sets.setCollection.size ||
        async_state.aggr_tipografiya
          ? state_sets.setCollection.set.map(s => (
              <View key={s.gtin}>
                <Text>{s.name}</Text>
                <ProgressBarSeccess size={s.amount} counter={s.data.length}>
                  <Text>
                    {state_sets.type_sets === 'new'
                      ? 'собрано'
                      : state_sets.type_sets === 'patch'
                      ? 'в наборе'
                      : 'проверено'}{' '}
                    {s.data.length} из {s.amount}
                  </Text>
                </ProgressBarSeccess>
              </View>
            ))
          : null}
        {state_sets.type_sets !== 'new' ||
        state_sets.setCollection.counter !== state_sets.setCollection.size ||
        async_state.aggr_tipografiya
          ? state_sets.setCollection.set.map(s => (
              <View key={s.gtin}>
                <Text>{s.name}</Text>
                <ProgressBarSeccess size={s.amount} counter={s.data.length}>
                  <Text>
                    {state_sets.type_sets === 'new'
                      ? 'собрано'
                      : state_sets.type_sets === 'patch'
                      ? 'в наборе'
                      : 'проверено'}{' '}
                    {s.data.length} из {s.amount}
                  </Text>
                </ProgressBarSeccess>
              </View>
            ))
          : null}
      </ScrollView>
      {state_sets.type_sets === 'new' ? (
        <MyText style={{ textAlign: 'center' }}>
          Наборов {state_sets.type_sets === 'new' ? 'собрано' : 'проверено'}{' '}
          {state_sets.setCollection.counter} из {state_sets.setCollection.size}
        </MyText>
      ) : (
        <View style={PublicCss.styles.mb10}></View>
      )}

      <ScrollView style={styles.listCode}>
        {state_aggregation.aggregationCollection.group.map(agrdm => (
          <ItemCheckDm key={agrdm.dm} agrdm={agrdm} />
        ))}
        {state_aggregation.aggregationCollection.group.map(agrdm => (
          <ItemCheckDm key={agrdm.dm} agrdm={agrdm} />
        ))}
        {state_aggregation.aggregationCollection.group.map(agrdm => (
          <ItemCheckDm key={agrdm.dm} agrdm={agrdm} />
        ))}
      </ScrollView>
    </>
  );
});
