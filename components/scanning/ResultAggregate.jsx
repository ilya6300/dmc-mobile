import {View, Button, StyleSheet, ScrollView} from 'react-native';
import React from 'react';
import {MyText} from '../UI/MyText';
// import state from '../service/state/state';
import state_aggregation from '../service/state/state_aggregation';
import {observer} from 'mobx-react-lite';
import crptApi from '../service/api/crpt.api';
import {LoaderBlueRow} from '../UI/LoaderBlueRow';
import state from '../service/state/state';

export const ResultAggregate = observer(
  ({setModalInfo, setAggregateFlag, result}) => {
    const closeResultContainer = () => {
      setAggregateFlag(false);
      setModalInfo(false);
    };
    return (
      <ScrollView style={styles.resultContainerScanning}>
        <MyText style={styles.textMargin}>Код агрегата - {result.code}</MyText>
        <MyText style={styles.textMargin}>
          GTIN: {state_aggregation.aggregationCollection.gtin}
        </MyText>

        <MyText style={styles.textMargin}>
          Уровень агрегации: {state_aggregation.aggregationCollection.level}
        </MyText>
        <MyText style={styles.textMargin}>
          Агрегирован:{' '}
          {result.aggregate !== null ? result.aggregate : 'Не в агрегате'}
        </MyText>
        <MyText style={styles.textMargin}>
          Упаковка: {state_aggregation.aggregationCollection.pack_name}
        </MyText>
        <MyText style={styles.textMargin}>
          Статус агрегата: {result.status_dm}
        </MyText>
        <MyText style={styles.textMargin}>
          Статус ЦРПТ: {crptApi.crpt_status}
        </MyText>
        <LoaderBlueRow dm={result.code} />
        <MyText style={styles.textMargin}>
          Номер задания: {state_aggregation.aggregationCollection.task}
        </MyText>
        <MyText style={styles.textMargin}>
          Комплектность: {state_aggregation.aggregationCollection.group.length}{' '}
          из {state_aggregation.aggregationCollection.size}
          {state_aggregation.aggregationCollection.group.length ===
          state_aggregation.aggregationCollection.size
            ? ' (собрано)'
            : ' (некомплект)'}
        </MyText>
        <MyText>Список КМ в агрегате: </MyText>
        <ScrollView style={styles.infoContainer}>
          {state_aggregation.aggregationCollection.group.map(a => (
            <MyText>{a.dm}</MyText>
          ))}
        </ScrollView>
        <Button onPress={closeResultContainer} title="Закрыть" />
      </ScrollView>
    );
  },
);

const styles = StyleSheet.create({
  resultContainerScanning: {
    // flex: 1,
    // justifyContent: 'space-between',
    height: '100%',
    width: '100%',
  },
  infoContainer: {
    marginTop: 10,
    marginBottom: 20,
    fontSize: 17,
  },
  textMargin: {
    marginBottom: 10,
  },
});
