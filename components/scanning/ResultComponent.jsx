import {View, Text, StyleSheet} from 'react-native';
import React, {useEffect} from 'react';

export const ResultComponent = ({setModalInfo, result}) => {
  const closeResultContainer = () => {
    setModalInfo(false);
  };
  return (
    <View style={styles.resultContainerScanning}>
      <View style={styles.infoContainer}>
        <Text>Код маркировки: {result.code}</Text>
        <Text>GTIN: {result.gtin}</Text>
        <Text>Продукция: {result.production}</Text>
        <Text>Статус: {result.status}</Text>
        <Text>Дата производства: {result.dateProduction}</Text>
        <Text>Дата сериализации: {result.dateSer}</Text>
        <Text>Дата эмиссии: {result.emission_date}</Text>
        <Text>Номер задания: {result.task}</Text>
        <Text>Дата задания: {result.date_task}</Text>
        <Text>Статус задания: {result.status_task}</Text>
        <Text>Агрегат: {result.agregate}</Text>
      </View>
      <Text onPress={closeResultContainer}>Закрыть</Text>
    </View>
  );
};

const styles = StyleSheet.create({
  resultContainerScanning: {
    flex: 1,
    // alignItems: 'center',
    justifyContent: 'space-between',
    width: '100%',
  },
  infoContainer: {
    flex: 1,
    marginTop: 20,
    gap: 10,
    fontSize: 17,
  },
});
