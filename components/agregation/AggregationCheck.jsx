import { View, Text, StyleSheet, Button } from 'react-native';
import React, { useLayoutEffect, useState } from 'react';
import { error, tasksGreen } from '../../style/var_style';
import state_aggregation from '../service/state/state_aggregation';
// import {
//   hideNavigationBar,
//   showNavigationBar,
// } from 'react-native-navigation-bar-color';
import { ProgressBarSeccess } from '../UI/ProgressBarSeccess';
import { MyText } from '../UI/MyText';
import async_state from '../service/state/async_state';
import { BroadcastReceiverScaner } from '../scanning/BroadcastReceiverScaner';
import QRScan from '../scanning/QRScan';
import state from '../service/state/state';
import { observer } from 'mobx-react-lite';
import { BackHandlerComponent } from '../UI/BackHandlerComponent';
import { ListChecAgrDm } from './ListChecAgrDm';
import audio_state from '../service/state/audio_state';
import PublicCss from '../../style/PublicCss';
import state_scan_code from '../service/state/state_scan_code';

export const AggregationCheck = ({
  // setHeaderVisible,
  agrCode,
  setAgregationCheck,
}) => {
  const [discrepancyFinished, setDiscrepancyFinished] = useState(false);

  useLayoutEffect(() => {
    state.setStatusBar(false);
    // hideNavigationBar();
    // setHeaderVisible(false);
  }, []);

  const closedFinishedModal = () => {
    state_aggregation.resetCountAggr();
    // setHeaderVisible(true);
    setAgregationCheck(false);
    state.setStatusBar(true);
    // showNavigationBar();
  };

  const scanSeccess = messages => {
    audio_state.soundSeccess();
    setClsMsg(tasksGreen);
    setMessage(messages);
  };

  const scanError = messages => {
    audio_state.soundError();
    setClsMsg(error);
    setMessage(messages);
  };

  const [valueDM, setValueDM] = useState('');
  const [duble, setDuble] = useState('');
  const [dubleAgregate, setDubleAgregate] = useState(agrCode);

  const checkDM = async dm_id => {
    if (dm_id.dm === dubleAgregate) {
      return;
    }
    if (state_aggregation.aggregationCollection.aggr_gtin === dm_id.dm) {
      return;
    }
    setValueDM(dm_id.dm);
    if (
      state_aggregation.aggregationCollection.group.find(
        dm =>
          dm.dm === dm_id.dm || dm.dm === state_scan_code.checkSsccOr(dm_id.dm),
      )
    ) {
      const dmID = state_aggregation.aggregationCollection.group.find(
        dm =>
          dm.dm === dm_id.dm || dm.dm === state_scan_code.checkSsccOr(dm_id.dm),
      );
      // КМ есть в списке агрегата
      if (!dmID.check) {
        setDuble(dm_id.dm);
        state_aggregation.editDMGroup(dmID);
        scanSeccess(`КМ ${dm_id.dm} проверен`);
      } else if (dmID.check) {
        return scanError(`КМ ${dm_id.dm} уже отсканирован ранее`);
      }
    } else {
      // if (
      //   state_aggregation.aggregationCollection.group.length >=
      //   state_aggregation.aggregationCollection.size
      // ) {
        return scanError('КМ не из списка.');
      // }
    }
  };

  const [clsMsg, setClsMsg] = useState('');
  const [message, setMessage] = useState('');

  const AgregateInfo = observer(() => {
    return (
      <View style={styles.containerAgregateInfo}>
        <BackHandlerComponent />
        <ProgressBarSeccess
          counter={state_aggregation.aggregationCollection.group.length}
          size={state_aggregation.aggregationCollection.size}
        >
          <MyText style={styles.agregateText}>
            Проверено {state_aggregation.aggregation_counter} / из{' '}
            {state_aggregation.aggregationCollection.group.length}
          </MyText>
        </ProgressBarSeccess>
        <MyText style={{ color: clsMsg }}>{message}</MyText>
        <ListChecAgrDm height={state.hDisplay * 0.55} />
      </View>
    );
  });

  if (!discrepancyFinished) {
    return (
      <View style={PublicCss.styles.containerAgregation}>
        <View style={styles.buttonContainerSerialization}>
          <Button title="   Выйти   " onPress={closedFinishedModal} />
          <Text style={{ color: !async_state.black_theme ? 'black' : 'white' }}>
            Агрегация {state_aggregation.aggregationCollection.aggr_gtin}.
            Задание
            {state_aggregation.aggregationCollection.task}
          </Text>
        </View>
        {async_state.scan_camera ? (
          state.loadingPage ? (
            <QRScan scanFunc={checkDM}>
              <AgregateInfo />
            </QRScan>
          ) : (
            <></>
          )
        ) : (
          <>
            <BroadcastReceiverScaner scanFunc={checkDM} />
            <AgregateInfo />
          </>
        )}
      </View>
    );
  } else {
    return <View View style={styles.containerAgregationFinished}></View>;
  }
};

const styles = StyleSheet.create({
  containerAgregationFinished: {
    flex: 1,
    width: '100%',
    alignItems: 'center',
    justifyContent: 'space-around',
  },
  containerAgregateInfo: {
    // height: '100%',
  },
});