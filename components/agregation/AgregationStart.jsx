import {View, Text, StyleSheet} from 'react-native';
import React, {useEffect, useState} from 'react';
import {GrayInfo} from '../UI/GrayInfo';
import QRScan from '../scanning/QRScan';
import {Agregation} from './Agregation';
import state from '../service/state/state';
import {BroadcastReceiverScaner} from '../scanning/BroadcastReceiverScaner';
import async_state from '../service/state/async_state';
import {observer} from 'mobx-react-lite';
import state_aggregation from '../service/state/state_aggregation';
import {AggregationPatch} from './AggregationPatch';
import {AggregationCheck} from './AggregationCheck';
import apiRequest from '../service/api/api.request';
import {AgregationSpeed} from './AgregationSpeed';

export const AgregationStart = observer(({setHeaderVisible, setLocation}) => {
  const [agregationNew, setAgregationNew] = useState(false);
  const [agregationPatch, setAgregationPatch] = useState(false);
  const [agregationCheck, setAgregationCheck] = useState(false);
  const [_agregationSpeed, setAgregationSpeed] = useState(false);
  const [agrCode, setAgrCode] = useState('');

  const openAgregation = async dm_id => {
    let _dm_id;
    if (_dm_id === dm_id) {
      return;
    }
    _dm_id = dm_id;
    setTimeout(() => {
      _dm_id = '';
    }, 1500);
    const res = await state_aggregation.createListAgrehate(dm_id);
    if (state.server_status !== 200) {
      return;
    }
    if (res === null) {
      return;
    }
    setAgrCode(dm_id);
    if (state_aggregation.aggr_dm_status === false) {
      return;
    } else if (state_aggregation.type_aggretion === 'new') {
      setAgregationPatch(false);
      setAgregationNew(true);
      setAgregationCheck(false);
      setAgregationSpeed(false);
    } else if (state_aggregation.type_aggretion === 'patch') {
      const chekAggregate = await apiRequest.dmInfo(dm_id);
      if (
        JSON.stringify(chekAggregate) !== '{}' &&
        chekAggregate !== undefined
      ) {
        return state.visibleMessageServer(
          true,
          'Отсканированный код, не является кодом агрегата',
        );
      }
      setAgregationNew(false);
      setAgregationPatch(true);
      setAgregationCheck(false);
      setAgregationSpeed(false);
    } else if (state_aggregation.type_aggretion === 'speed') {
      const chekAggregate = await apiRequest.dmInfo(dm_id);
      if (
        JSON.stringify(chekAggregate) !== '{}' &&
        chekAggregate !== undefined
      ) {
        return state.visibleMessageServer(
          true,
          'Отсканированный код, не является кодом агрегата',
        );
      }
      setAgregationNew(false);
      setAgregationPatch(false);
      setAgregationCheck(false);
      setAgregationSpeed(true);
    } else {
      const chekAggregate = await apiRequest.dmInfo(dm_id);
      if (
        JSON.stringify(chekAggregate) !== '{}' &&
        chekAggregate !== undefined
      ) {
        return state.visibleMessageServer(
          true,
          'Отсканированный код, не является кодом агрегата',
        );
      }
      setAgregationNew(false);
      setAgregationPatch(false);
      setAgregationCheck(true);
      setAgregationSpeed(false);
    }
  };
  useEffect(() => {
    state_aggregation.resetCountAggr();
    if (state_aggregation.type_aggretion === 'new') {
      setLocation('Сбор агрегата');
    }
    if (state_aggregation.type_aggretion === 'patch') {
      setLocation('Изменить агрегат');
    }
    if (state_aggregation.type_aggretion === 'check') {
      setLocation('Проверить агрегат');
    }
    if (state_aggregation.type_aggretion === 'speed') {
      setLocation('Быстрое изменение');
    }
  }, []);

  if (
    !agregationNew &&
    !agregationPatch &&
    !agregationCheck &&
    !_agregationSpeed
  ) {
    return (
      <View style={styles.containerAgregation}>
        {async_state.scan_camera ? (
          <QRScan scanFunc={openAgregation}>
            {state_aggregation.type_aggretion === 'new' ? (
              <Text style={styles.infoText}>
                Отсканируйте код агрегации, начала сбора агрегации
              </Text>
            ) : state_aggregation.type_aggretion === 'patch' ? (
              <Text style={styles.infoText}>
                Отсканируйте код агрегата, чтобы изменить уже существующий
                состав (Отбраковать, изьять, добавить).
              </Text>
            ) : state_aggregation.type_aggretion === 'speed' ? (
              <View>
                <Text style={styles.infoText}>
                  Отсканируйте код агрегата, чтобы изменить уже существующий
                  состав (Отбраковать, изьять, добавить).
                </Text>
                <Text style={styles.infoText}>
                  Быстрый режим позволяет изменять состав, мгновенно отсанировав
                  код
                </Text>
              </View>
            ) : (
              <Text style={styles.infoText}>
                Отсканируйте код агрегата, чтобы проверить этот агрегат
              </Text>
            )}
          </QRScan>
        ) : (
          <View style={styles.containerScaner}>
            <BroadcastReceiverScaner scanFunc={openAgregation} />
            {state_aggregation.type_aggretion === 'new' ? (
              <GrayInfo text="Отсканируйте код агрегации, начала сбора агрегации" />
            ) : state_aggregation.type_aggretion === 'patch' ? (
              <GrayInfo
                text="Отсканируйте код агрегата, чтобы изменить уже существующий
                состав (Отбраковать, изьять, добавить)."
              />
            ) : state_aggregation.type_aggretion === 'speed' ? (
              <View style={{gap: 20}}>
                <GrayInfo
                  text="Отсканируйте код агрегата, чтобы изменить уже существующий
                  состав (Отбраковать, изьять, добавить)."
                />
                <GrayInfo text="Быстрый режим позволяет мгновенно изымать или добавлять в агрегат, отсканировав код" />
              </View>
            ) : (
              <GrayInfo text="Отсканируйте код агрегата, чтобы проверить этот агрегат" />
            )}
          </View>
        )}
      </View>
    );
  }
  if (agregationNew) {
    return (
      <Agregation
        agrCode={agrCode}
        setHeaderVisible={setHeaderVisible}
        setAgregationNew={setAgregationNew}
        setAgrCode={setAgrCode}
      />
    );
  }
  if (agregationPatch) {
    return (
      <AggregationPatch
        agrCode={agrCode}
        setHeaderVisible={setHeaderVisible}
        setAgregationPatch={setAgregationPatch}
        setAgrCode={setAgrCode}
      />
    );
  }
  if (agregationCheck) {
    return (
      <AggregationCheck
        agrCode={agrCode}
        setHeaderVisible={setHeaderVisible}
        setAgregationCheck={setAgregationCheck}
        setAgrCode={setAgrCode}
      />
    );
  }
  if (_agregationSpeed) {
    return (
      <AgregationSpeed
        agrCode={agrCode}
        setHeaderVisible={setHeaderVisible}
        setAgrCode={setAgrCode}
        setAgregationSpeed={setAgregationSpeed}
      />
    );
  }
});

const styles = StyleSheet.create({
  containerAgregation: {
    flex: 1,
    height: '100%',
    alignItems: 'center',
    gap: 10,
  },
  containerScaner: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  infoText: {
    color: 'white',
    backgroundColor: async_state.scan_camera ? '#00000030' : 'none',
    padding: 5,
    borderRadius: 8,
    fontSize: 22,
    marginTop: 25,
  },
});
