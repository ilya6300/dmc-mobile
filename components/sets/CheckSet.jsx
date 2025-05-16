import {View,  Button} from 'react-native';
import React, {useState} from 'react';
import {SetsInfo} from './SetInfo';
import {ModalPrinting} from '../agregation/ModalPrinting';
import {MyText} from '../UI/MyText';
import QRScan from '../scanning/QRScan';
import {BroadcastReceiverScaner} from '../scanning/BroadcastReceiverScaner';
import state_aggregation from '../service/state/state_aggregation';
import state_sets from '../service/state/state_sets';
import PublicCss from '../../style/PublicCss';
import {observer} from 'mobx-react-lite';
import audio_state from '../service/state/audio_state';
import {error, tasksGreen} from '../../style/var_style';

export const CheckSet = observer(({setCheckSet}) => {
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

  const scanFunc = async dm_id => {
    try {
      console.log(dm_id);
      const dmID = state_aggregation.aggregationCollection.group.find(
        dm => dm.dm === dm_id,
      );
      if (dmID) {
        if (!dmID.check) {
          await state_sets.addCheakGroup(dmID);
          scanSeccess('Проверен');
        } else {
          return scanError(`КМ ${dm_id} уже был проверен`);
        }
      } else {
        return scanError(`КМ ${dm_id} не принадлежит текущему набору`);
      }
    } catch (e) {
      console.error(e);
    }
  };

  if (state_sets.setCollection.gtin !== null) {
    return (
      <View style={PublicCss.styles.containerAgregation}>
        <View style={PublicCss.styles.btnContainer_sb}>
          <MyText style={{fontSize: 16}}>
            Задание: {state_sets.setCollection.task}
          </MyText>
          <Button title="Выход" onPress={() => setCheckSet(false)} />
        </View>

        {!state_aggregation.modal_printer_flag ? (
          <>
            {state_aggregation.scan_camera &&
            !state_aggregation.modal_printer_flag ? (
              <>
                <QRScan scanFunc={scanFunc}>
                  <SetsInfo message={message} clsMsg={clsMsg} />
                </QRScan>
              </>
            ) : (
              <>
                {!state_aggregation.modal_printer_flag ? (
                  <>
                    <BroadcastReceiverScaner scanFunc={scanFunc} />
                    <SetsInfo message={message} clsMsg={clsMsg} />
                  </>
                ) : (
                  <></>
                )}
              </>
            )}
          </>
        ) : (
          <ModalPrinting
            completePrinting={completePrinting}
            nextAggregationFunc={nextAggregationFunc}
          />
        )}
      </View>
    );
  }
});
