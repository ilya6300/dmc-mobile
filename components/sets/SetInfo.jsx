import { View, Text, ScrollView, StyleSheet } from 'react-native';
import React from 'react';
import { MyText } from '../UI/MyText';
import { ProgressBarSeccess } from '../UI/ProgressBarSeccess';
import state_sets from '../service/state/state_sets';
import state_aggregation from '../service/state/state_aggregation';
import { ItemCheckDm } from '../agregation/ItemCheckDm';
import { observer } from 'mobx-react-lite';
import async_state from '../service/state/async_state';
import PublicCss from '../../style/PublicCss';
import state from '../service/state/state';

export const SetsInfo = observer(({ message, clsMsg }) => {
  if (state_sets.setCollection.gtin !== null) {
    return (
      <View style={styles.containerListAgregate}>
        {state_sets.type_sets === 'new' ? (
          <MyText>Набор будет собран автоматически, после полной сборки</MyText>
        ) : null}
        <MyText
          style={{
            fontSize: 19,
            textAlign: 'center',
          }}
        >
          {state_sets.setCollection.name}
        </MyText>
        <Text style={{ color: clsMsg, height: 46 }}>
          {message.split('').join('\u200B')}
        </Text>
        <ScrollView style={styles.listProduct}>
          {(state_sets.setCollection.counter !==
            state_sets.setCollection.size &&
            !async_state.aggr_tipografiya) ||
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
            {state_sets.setCollection.counter} из{' '}
            {state_sets.setCollection.size}
          </MyText>
        ) : (
          <View style={PublicCss.styles.mb10}></View>
        )}

        <ScrollView style={styles.listCode}>
          {state_aggregation.aggregationCollection.group.map(agrdm => (
            <ItemCheckDm key={agrdm.dm} agrdm={agrdm} />
          ))}
        </ScrollView>
      </View>
    );
  }
});
const styles = StyleSheet.create({
  containerListAgregate: {
    // flex: 1,
    width: state.wDisplay * 0.96,
  },
  listCode: {
    height:
      state_sets.type_sets === 'new'
        ? state.hDisplay * 0.17
        : state.hDisplay * 0.25,
  },
  listProduct: {
    height: state.hDisplay * 0.21,
  },
});
