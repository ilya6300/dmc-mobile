import {View, Text, Button, StyleSheet} from 'react-native';
import React from 'react';
import {MyText} from '../UI/MyText';
import PublicCss from '../../style/PublicCss';
import state_sets from '../service/state/state_sets';
import {ProgressBarSeccess} from '../UI/ProgressBarSeccess';
import async_state from '../service/state/async_state';
import { BroadcastReceiverScaner } from '../scanning/BroadcastReceiverScaner';
import QRScan from '../scanning/QRScan';

const SetNew = ({setNewSet}) => {
  const checkDM = async dm_id => {
    try {
      console.log(dm_id);
    } catch (e) {
      console.error(e);
    }
  };

  return (
    <View style={PublicCss.styles.containerAgregation}>
      <View style={PublicCss.styles.btnContainer_sb}>
        <MyText style={{fontSize: 16}}>
          Задание: {state_sets.setCollection.task}
        </MyText>
        <Button title="Выход" onPress={() => setNewSet(false)} />
      </View>
      <MyText>Набор будет собран автоматически, после полной сборки</MyText>
      <MyText
        style={{
          fontSize: 19,
          marginTop: 10,
          marginBottom: 15,
          textAlign: 'center',
        }}>
        {state_sets.setCollection.name}
      </MyText>
      {state_sets.setCollection.set.map(s => (
        <View key={s.gtin}>
          <Text>{s.name}</Text>
          <ProgressBarSeccess size={s.amount} counter={s.data.length}>
            <Text>
              собрано {s.data.length} из {s.amount}
            </Text>
          </ProgressBarSeccess>
        </View>
      ))}
      <MyText style={{textAlign: 'center'}}>
        Наборов собрано {state_sets.setCollection.counter} из{' '}
        {state_sets.setCollection.size}
      </MyText>
      {async_state.scan_camera && !state_sets.modal_printer_flag ? (
        <>
          <QRScan scanFunc={checkDM}>
            {/* <AgregateInfo /> */}
          </QRScan>
        </>
      ) : (
        <View style={{height: '85%'}}>
          {!state_sets.modal_printer_flag ? (
            <BroadcastReceiverScaner scanFunc={checkDM} />
          ) : (
            <></>
          )}
          {/* <AgregateInfo /> */}
        </View>
      )}
    </View>
  );
};

export default SetNew;

const styles = StyleSheet.create({});
