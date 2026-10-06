import { View, Button } from 'react-native';
import React, { useLayoutEffect, useState } from 'react';
import { SetsInfo } from './SetInfo';
import { ModalPrinting } from '../agregation/ModalPrinting';
import { MyText } from '../UI/MyText';
import QRScan from '../scanning/QRScan';
import { BroadcastReceiverScaner } from '../scanning/BroadcastReceiverScaner';
import state_aggregation from '../service/state/state_aggregation';
import state_sets from '../service/state/state_sets';
import PublicCss from '../../style/PublicCss';
import { observer } from 'mobx-react-lite';
import audio_state from '../service/state/audio_state';
import { error, tasksGreen } from '../../style/var_style';
import async_state from '../service/state/async_state';
import { BtnStyle } from '../UI/buttons/BtnStyle';
import state from '../service/state/state';
import { BackHandlerComponent } from '../UI/BackHandlerComponent';

export const CheckSet = observer(({ setCheckSet }) => {
  useLayoutEffect(() => {
    state.setStatusBar(false);
  }, []);

  const [message, setMessage] = useState('');
  const [clsMsg, setClsMsg] = useState('');

  const scanError = messages => {
    audio_state.soundError();
    setClsMsg(error);
    setMessage(messages);
  };

  const scanSeccess = messages => {
    audio_state.soundSeccess();
    setClsMsg(tasksGreen);
    setMessage(messages);
  };

  const exitSet = () => {
    state.setStatusBar(true);
    setCheckSet(false);
  };

  const scanFunc = async dm_id => {
    try {
      const dmID = state_aggregation.aggregationCollection.group.find(
        dm => dm.dm === dm_id.dm,
      );
      if (dmID) {
        if (!dmID.check) {
          await state_sets.addCheakGroup(dmID);
          scanSeccess('Проверен');
        } else {
          return scanError(`КМ ${dm_id.dm} уже был проверен`);
        }
      } else {
        return scanError(`КМ ${dm_id.dm} не принадлежит текущему набору`);
      }
    } catch (e) {
      console.error(e);
    }
  };

  if (state_sets.setCollection.gtin !== null) {
    return (
      <View style={PublicCss.styles.containerSet}>
        <BackHandlerComponent />
        <View style={PublicCss.styles.btnContainer_sb}>
          <MyText style={{ fontSize: 16 }}>
            Задание: {state_sets.setCollection.task}
          </MyText>
          <BtnStyle
            title="Выход"
            style={{ width: state.wDisplay * 0.4 }}
            onPress={exitSet}
          />
        </View>

        {!state_aggregation.modal_printer_flag ? (
          <>
            {async_state.scan_camera ? (
              <QRScan scanFunc={scanFunc}>
                <SetsInfo message={message} clsMsg={clsMsg} />
              </QRScan>
            ) : (
              <>
                <BroadcastReceiverScaner scanFunc={scanFunc} />
                <SetsInfo message={message} clsMsg={clsMsg} />
              </>
            )}
          </>
        ) : (
          <ModalPrinting
            lvl={state_aggregation.aggregationCollection.level}
            completePrinting={completePrinting}
            nextAggregationFunc={nextAggregationFunc}
          />
        )}
      </View>
    );
  }
});
