import {View, StyleSheet, ScrollView, Button} from 'react-native';
import React from 'react';
import {MyText} from '../UI/MyText';
import {observer} from 'mobx-react-lite';
import crptApi from '../service/api/crpt.api';
import {LoaderBlueRow} from '../UI/LoaderBlueRow';

export const ResultComponent = observer(({setModalInfo, result, setDMFlag}) => {
  // useEffect(() => {
  //   crptApi.getCrptStatus(result.code);
  // }, []);
  const closeResultContainer = () => {
    setDMFlag(false);
    setModalInfo(false);
  };
  return (
    <View style={styles.resultContainerScanning}>
      <ScrollView style={styles.infoContainer}>
        <MyText style={styles.textMargin}>Код маркировки: {result.code}</MyText>
        <MyText style={styles.textMargin}>GTIN: {result.gtin} </MyText>
        <MyText style={styles.textMargin}>Агрегат: {result.aggregate} </MyText>
        <MyText style={styles.textMargin}>
          Продукция: {result.production}
        </MyText>
        <MyText style={styles.textMargin}>Статус: {result.status} </MyText>

        <LoaderBlueRow />
        <MyText style={styles.textMargin}>
          Дата производства: {result.dateProduction}
        </MyText>
        <MyText style={styles.textMargin}>
          Дата сериализации: {result.dateSer}
        </MyText>
        <MyText style={styles.textMargin}>
          Дата эмиссии: {result.emission_date}
        </MyText>
        <MyText style={styles.textMargin}>Номер задания: {result.task} </MyText>
        <MyText style={styles.textMargin}>
          Дата задания: {result.date_task}
        </MyText>
        <MyText style={styles.textMargin}>
          Статус задания: {result.status_task}
        </MyText>
      </ScrollView>
      <Button onPress={closeResultContainer} title="Закрыть" />
    </View>
  );
});

const styles = StyleSheet.create({
  resultContainerScanning: {
    flex: 1,
    justifyContent: 'space-between',
    width: '100%',
  },
  infoContainer: {
    marginTop: 20,
    marginBottom: 20,
    fontSize: 17,
  },
  textMargin: {
    marginBottom: 10,
  },
});
