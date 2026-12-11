import { View, Text, StyleSheet } from 'react-native';
import React, { useCallback, useLayoutEffect, useState } from 'react';
import { error, tasksGreen } from '../../style/var_style';
import state_aggregation from '../service/state/state_aggregation';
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
import { BtnStyle } from '../UI/buttons/BtnStyle';
import { overlayPresentationFromDmInfo } from '../scanning/dmInfoOverlayPresentation';

export const AggregationCheck = ({ agrCode, setAgregationCheck }) => {
  useLayoutEffect(() => {
    state.setStatusBar(false);
  }, []);

  const closedFinishedModal = () => {
    state_aggregation.resetCountAggr();
    setAgregationCheck(false);
    state.setStatusBar(true);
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

  const [dubleAgregate, setDubleAgregate] = useState(agrCode);

  const checkDM = async dm_id => {
    console.log(`Проверка агрегата: сканирование кода ${dm_id?.dm}`);
    if (dm_id.dm === dubleAgregate) {
      return;
    }
    if (state_aggregation.aggregationCollection.aggr_gtin === dm_id.dm) {
      return;
    }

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
        state_aggregation.editDMGroup(dmID);
        
        scanSeccess(`Код ${dm_id.dm} проверен`);
      } else if (dmID.check) {
        return scanError(`Код ${dm_id.dm} уже отсканирован ранее`);
      }
    } else {
      return scanError('Код не из списка');
    }
  };

  const [clsMsg, setClsMsg] = useState('');
  const [message, setMessage] = useState('');

  const useArrayCameraCheck =
    async_state.scan_camera && async_state.array_scan_camera;

  const getCheckOverlayPresentation = useCallback(dm => {
    const item = state_aggregation.aggregationCollection.group.find(
      g => g.dm === dm || g.dm === state_scan_code.checkSsccOr(dm),
    );
    if (!item) {
      return null;
    }
    return overlayPresentationFromDmInfo({ status: item.status });
  }, []);

  const AgregateInfo = observer(() => {
    return (
      <>
        <BackHandlerComponent />
        <ProgressBarSeccess
          counter={state_aggregation.aggregationCollection.group.length}
          size={state_aggregation.aggregationCollection.size}
        >
          <MyText style={styles.agregateText}>
            Проверено {state_aggregation.aggregation_counter} из{' '}
            {state_aggregation.aggregationCollection.group.length}
          </MyText>
        </ProgressBarSeccess>
        <MyText
          style={{ color: clsMsg, height: 46, flexShrink: 1, width: '100%' }}
        >
          {message.split('').join('\u200B')}
        </MyText>
        <ListChecAgrDm height={state.hDisplay * 0.55} />
      </>
    );
  });

  return (
    <View style={PublicCss.styles.containerAgregation}>
      <View style={PublicCss.styles.infoList1}>
        <BtnStyle
          title="Выйти"
          style={{ width: state.wDisplay * 0.4 }}
          onPress={closedFinishedModal}
        />
        <MyText>
          Агрегат {state_aggregation.aggregationCollection.aggr_gtin}
        </MyText>
        <MyText>Задание {state_aggregation.aggregationCollection.task}</MyText>
      </View>
      {async_state.scan_camera ? (
        state.loadingPage ? (
          <QRScan
            scanFunc={checkDM}
            color={error}
            arrayScanDispatch={useArrayCameraCheck}
            getOverlayPresentation={
              useArrayCameraCheck ? getCheckOverlayPresentation : undefined
            }
            skipOverlayWithoutParsedDm={useArrayCameraCheck}
          >
            <AgregateInfo />
          </QRScan>
        ) : null
      ) : (
        <>
          <BroadcastReceiverScaner scanFunc={checkDM} />
          <AgregateInfo />
        </>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  containerAgregationFinished: {
    flex: 1,
    width: '100%',
    alignItems: 'center',
    justifyContent: 'space-around',
  },
});
