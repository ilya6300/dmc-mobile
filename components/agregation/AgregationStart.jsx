import {View, Text, StyleSheet} from 'react-native';
import React, {useEffect, useState} from 'react';
import {GrayInfo} from '../UI/GrayInfo';
import QRScan from '../scanning/QRScan';
import {Agregation} from './Agregation';
import state from '../service/state/state';
import {BroadcastReceiverScaner} from '../scanning/BroadcastReceiverScaner';
import async_state from '../service/state/async_state';

export const AgregationStart = ({setHeaderVisible, setLocation}) => {
  const [agregation, setAgregation] = useState(false);
  const [agrCode, setAgrCode] = useState('');
  const [agrCollection, setAgrCollection] = useState([]);

  const openAgregation = async dm_id => {
    // Alert.alert(dm_id);
    const res = await state.createListAgrehate(dm_id);
    if (state.server_status !== 200) {
      return;
    }
    console.log('res agr', res);
    if (res === null) {
      return state.visibleMessageServer(
        true,
        `Код агрегации "${dm_id}" - отсутствует в базе!`,
      );
    }
    setAgrCollection(res);
    setAgrCode(dm_id);
    setAgregation(true);
  };
  useEffect(() => {
    setLocation('Агрегация');
  }, []);

  if (!agregation) {
    return (
      <View style={styles.containerAgregation}>
        {async_state.scan_camera ? (
          <QRScan scanFunc={openAgregation}>
            <Text style={styles.infoText}>
              Отсканируйте код агрегации, начала сбора агрегации
            </Text>
          </QRScan>
        ) : (
          <View style={styles.containerScaner}>
            <BroadcastReceiverScaner scanFunc={openAgregation} />
            <GrayInfo text="Отсканируйте код агрегации, начала сбора агрегации" />
          </View>
        )}
      </View>
    );
  } else {
    return (
      <Agregation
        agrCode={agrCode}
        agrCollection={agrCollection}
        setAgrCollection={setAgrCollection}
        setHeaderVisible={setHeaderVisible}
        setAgregation={setAgregation}
      />
    );
  }
};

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
