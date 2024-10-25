import {View, Button, StyleSheet, ScrollView} from 'react-native';
import React from 'react';
import {MyText} from '../UI/MyText';
import state from '../service/state/state';

export const ResultAggregate = ({setModalInfo, setAggregateFlag, result}) => {
  const closeResultContainer = () => {
    setAggregateFlag(false);
    setModalInfo(false);
  };
  return (
    <View style={styles.resultContainerScanning}>
      <MyText style={styles.textMargin}>Код агрегата - {result}</MyText>
      <MyText style={styles.textMargin}>
        Уровень агрегации: {state.agregationCollection.level}
      </MyText>
      <MyText style={styles.textMargin}>
        Комплектность: {state.agregationCollection.group.length} из{' '}
        {state.agregationCollection.size}
        {state.agregationCollection.group.length ===
        state.agregationCollection.size
          ? ' (собрано)'
          : ' (некомплект)'}
      </MyText>
      <MyText>Список КМ в агрегате: </MyText>
      <ScrollView style={styles.infoContainer}>
        {state.agregationCollection.group.map(a => (
          <MyText>{a.dm}</MyText>
        ))}
      </ScrollView>
      <Button onPress={closeResultContainer} title="Закрыть" />
    </View>
  );
};

const styles = StyleSheet.create({
  resultContainerScanning: {
    flex: 1,
    justifyContent: 'space-between',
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
