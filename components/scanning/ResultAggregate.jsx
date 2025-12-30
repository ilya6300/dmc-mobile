import { Button, StyleSheet, ScrollView, Text } from 'react-native';
import React from 'react';
import { MyText } from '../UI/MyText';
import state_aggregation from '../service/state/state_aggregation';
import { observer } from 'mobx-react-lite';
import { LoaderBlueRow } from '../UI/LoaderBlueRow';
import { AggrResultStructura } from './AggrResultStructura';

export const ResultAggregate = observer(
  ({ setModalInfo, setAggregateFlag, result }) => {
    const closeResultContainer = () => {
      setAggregateFlag(false);
      setModalInfo(false);
    };
    return (
      <ScrollView style={styles.resultContainerScanning}>
        {/* <MyText style={styles.textMargin}>
          Код агрегата - <Text style={styles.textResult}>{result.code}</Text>
        </MyText> */}
        <AggrResultStructura result={result} />
        <MyText style={styles.textMargin}>
          GTIN:{' '}
          <Text style={styles.textResult}>
            {state_aggregation.aggregationCollection.gtin}
          </Text>
        </MyText>
        <MyText style={styles.textMargin}>
          Продукция: <Text style={styles.textResult}>{result.production}</Text>
        </MyText>
        <MyText style={styles.textMargin}>
          Уровень агрегации:{' '}
          <Text style={styles.textResult}>
            {state_aggregation.aggregationCollection.level}
          </Text>
        </MyText>
        {/* <MyText style={styles.textMargin}>
          Агрегирован:{' '}
          <Text style={styles.textResult}>
            {result.aggregate !== null ? result.aggregate : 'Не в агрегате'}
          </Text>
        </MyText> */}
        <MyText style={styles.textMargin}>
          Упаковка:{' '}
          <Text style={styles.textResult}>
            {state_aggregation.aggregationCollection.pack_name}
          </Text>
        </MyText>
        <MyText style={styles.textMargin}>
          Статус агрегата:
          <Text style={[{ color: result.status_dm_color }, styles.textResult]}>
            {result.status_dm}
          </Text>
        </MyText>
        <LoaderBlueRow dm={result.code} />
        <MyText style={styles.textMargin}>
          Номер задания:{' '}
          <Text style={styles.textResult}>
            {state_aggregation.aggregationCollection.task}
          </Text>
        </MyText>
        <MyText style={styles.textMargin}>
          Дата производства:
          <Text style={styles.textResult}>
            {new Date(
              state_aggregation.aggregationCollection.mandate,
            ).toLocaleDateString()}
          </Text>
        </MyText>
        <MyText style={styles.textMargin}>
          Дата задания:
          <Text style={styles.textResult}>
            {new Date(state_aggregation.aggregationCollection.taskdate).toLocaleDateString()}
          </Text>
        </MyText>
        <MyText style={styles.textMargin}>
          Комплектность:{' '}
          <Text style={styles.textResult}>
            {state_aggregation.aggregationCollection.group.length} из{' '}
            {state_aggregation.aggregationCollection.size}
            {state_aggregation.aggregationCollection.group.length ===
            state_aggregation.aggregationCollection.size
              ? ' (собрано)'
              : ' (некомплект)'}
          </Text>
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
    height: '100%',
    width: '100%',
    paddingBottom: 40,
  },
  infoContainer: {
    marginTop: 10,
    marginBottom: 20,
    fontSize: 17,
  },
  textMargin: {
    marginBottom: 10,
  },
  textResult: {
    fontWeight: '700',
  },
});
