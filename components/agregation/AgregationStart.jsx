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

export const AgregationStart = observer(({setHeaderVisible, setLocation}) => {
  const [agregationNew, setAgregationNew] = useState(false);
  const [agregationPatch, setAgregationPatch] = useState(false);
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
    console.log('res agr', res);
    if (res === null) {
      return;
    }
    if (state_aggregation.aggr_dm_status === false) {
      return;
    } else if (state_aggregation.type_aggretion === 'new') {
      setAgregationPatch(false);
      setAgregationNew(true);
    } else {
      setAgregationNew(false);
      setAgregationPatch(true);
    }
    setAgrCode(dm_id);
  };
  useEffect(() => {
    state_aggregation.resetCountAggr();
    if (state_aggregation.type_aggretion === 'new') {
      setLocation('Сбор агрегата');
    }
    if (state_aggregation.type_aggretion === 'patch') {
      setLocation('Изменить агрегат');
    }
  }, []);

  if (!agregationNew && !agregationPatch) {
    return (
      <View style={styles.containerAgregation}>
        {async_state.scan_camera ? (
          <QRScan scanFunc={openAgregation}>
            {state_aggregation.type_aggretion === 'new' ? (
              <Text style={styles.infoText}>
                Отсканируйте код агрегации, начала сбора агрегации
              </Text>
            ) : (
              <Text style={styles.infoText}>
                Отсканируйте код агрегата, чтобы изменить уже существующий
                состав (Отбраковать, изьять, добавить).
              </Text>
            )}
          </QRScan>
        ) : (
          <View style={styles.containerScaner}>
            <BroadcastReceiverScaner scanFunc={openAgregation} />
            {state_aggregation.type_aggretion === 'new' ? (
              <GrayInfo text="Отсканируйте код агрегации, начала сбора агрегации" />
            ) : (
              <GrayInfo
                text="Отсканируйте код агрегата, чтобы изменить уже существующий
                состав (Отбраковать, изьять, добавить)."
              />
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
        // agrCollection={agrCollection}
        // setAgrCollection={setAgrCollection}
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
        // agrCollection={agrCollection}
        // setAgrCollection={setAgrCollection}
        setHeaderVisible={setHeaderVisible}
        setAgregationPatch={setAgregationPatch}
        setAgrCode={setAgrCode}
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
