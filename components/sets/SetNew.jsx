import { View, Button } from 'react-native';
import React, { useLayoutEffect, useState } from 'react';
import { MyText } from '../UI/MyText';
import PublicCss from '../../style/PublicCss';
import state_sets from '../service/state/state_sets';
import async_state from '../service/state/async_state';
import { BroadcastReceiverScaner } from '../scanning/BroadcastReceiverScaner';
import QRScan from '../scanning/QRScan';
import apiRequest from '../service/api/api.request';
import state_debug from '../service/state/state_debug';
import state from '../service/state/state';
import { error, tasksGreen } from '../../style/var_style';
import { observer } from 'mobx-react-lite';
import audio_state from '../service/state/audio_state';
import state_aggregation from '../service/state/state_aggregation';
import { ModalPrinting } from '../agregation/ModalPrinting';
import { SetsInfo } from './SetInfo';
// import {hideNavigationBar} from 'react-native-navigation-bar-color';
import state_scan_code from '../service/state/state_scan_code';

const SetNew = observer(({ setNewSet }) => {
  const [message, setMessage] = useState('');
  const [clsMsg, setClsMsg] = useState('');

  useLayoutEffect(() => {
    state_aggregation.setParameters('reprint', false);
    state.setStatusBar(true);
  }, []);

  const checkDmSet = async dm_id => {
    if (state_aggregation.modal_printer_flag) return;
    try {
      state.setParameters('scan_allowed', false);
      const result = {
        _dm: null,
        gtin: null,
        error: null,
        isError: false,
      };

      const resultError = async message => {
        try {
          state.setScanAllowed(true);
          result.error = message;
          state_debug.addRowDebugAction(
            `Ошибка сбора набора! ${state_sets.setCollection.task}`,
            message,
            error,
          );
          setMessage(message);
          setClsMsg(error);
          result.isError = true;
        } catch (e) {
          console.error('resultError', e);
        } finally {
          state.setParameters('scan_allowed', true);
          audio_state.soundError();
        }
      };

      const resDM = await apiRequest.dmInfo(dm_id);
      if (resDM) {
        const checkGTIN = state_sets.setCollection.set.find(
          g => g.gtin === resDM.gtin,
        );
        if (resDM.status !== 30 && resDM.status !== 60 && resDM.status !== 80) {
          resultError(`Неподходящий статус. Статус КМ ${resDM.status}`);
          return result;
        }
        if (resDM.aggregate !== null && resDM.aggregate !== '') {
          resultError('Уже находится в наборе');
          return result;
        }
        if (!checkGTIN) {
          resultError(
            `Gtin не соответствует набору. Вы пытаетесь добавить gtin ${resDM.gtin}`,
          );
          return result;
        } else {
          if (checkGTIN.data.length === checkGTIN.amount) {
            resultError(
              `GTIN ${resDM.gtin} уже укомплектован в текущем наборе`,
            );
            return result;
          }
          const _dm = checkGTIN.data.find(d => d.dm === dm_id);
          if (_dm) {
            resultError(`КМ ${dm_id} уже добавлена в текущем наборе`);
            return result;
          }
          result._dm = dm_id;
          result.gtin = resDM.gtin;
          return result;
        }
      }
    } catch (e) {
      console.error(e);
    }
  };

  const exitSet = () => {
    state_aggregation.setParameters('modal_printer_flag', false);
    setNewSet(false);
  };

  const checkDM = async dm_id => {
    if (!state.scan_allowed || state_aggregation.modal_printer_flag) return;
    try {
      const result = await checkDmSet(dm_id.dm);
      if (!result.isError) {
        const res = state_sets.addCountSet(result);
        if (res) {
          // if (async_state.control_print_sets) {
          //   state_aggregation.setParameters(
          //     'modal_printer_flag',
          //     true,
          //   );
          // }
          setMessage(`КМ ${dm_id.dm} успешно добавлен в набор`);
          setClsMsg(tasksGreen);
        } else {
          nextAggregationFunc();
        }
        state.setScanAllowed(true);
      }
      state.setScanAllowed(true);
    } catch (e) {
      console.error(e);
    }
  };

  const nextAggregationFunc = async () => {
    setMessage('');
    state_aggregation.setCompleteSizeAggregation(
      state_aggregation.aggregationCollection.level,
    );
    const res = await state_aggregation.nextAggregation(
      state_aggregation.aggregationCollection.level,
    );
    if (res) {
      await state_aggregation.setCompleteSizeAggregation();
      state_sets.clearSet();
    }
  };

  const completePrinting = aggr_id => {
    const print = state_scan_code.completePrinting(aggr_id);
    // const checkGS =
    //   state_aggregation.aggregationCollection.aggr_dm.includes(``);
    // state_debug.addRowDebugAction(
    //   `Тест контрольное окно - `,
    //   `дм - ${aggr_id.dm}, tail -  ${aggr_id?.tail}, gs  - ${
    //     checkGS ? 'есть' : 'нет'
    //   }`,
    //   tasksGreen,
    // );
    // if (
    //   aggr_id.dm !== state_aggregation.aggregationCollection.aggr_dm &&
    //   !checkGS
    // ) {
    //   state_debug.addRowDebugAction(
    //     `Контрольное окно печати`,
    //     `Отсканировано - ${aggr_id.dm}, напечатно - ${state_aggregation.aggregationCollection.aggr_dm}`,
    //     error,
    //   );
    //   return state.visibleMessageServer(
    //     true,
    //     'Отсканирован неверный код. Для продолжения отсканируйте КМ текущего набора. Если КМ не распечатан или потерян, распечатайте повторно',
    //   );
    // }
    // if (
    //   `${aggr_id.dm}${aggr_id?.tail}` !==
    //     state_aggregation.aggregationCollection.aggr_dm &&
    //   checkGS
    // ) {
    //   state_debug.addRowDebugAction(
    //     `Контрольное окно печати c gs`,
    //     `Отсканировано - ${aggr_id.dm}${aggr_id.tail}, напечатно - ${state_aggregation.aggregationCollection.aggr_dm}`,
    //     error,
    //   );
    //   return state.visibleMessageServer(
    //     true,
    //     'Отсканирован неверный код. Для продолжения отсканируйте КМ текущего набора. Если КМ не распечатан или потерян, распечатайте повторно',
    //   );
    // }
    if (print.status === 200) {
      nextAggregationFunc();
      state_aggregation.setModalPrinterFlag(false);
    }
  };

  return (
    <View style={PublicCss.styles.containerAgregation}>
      <View style={PublicCss.styles.btnContainer_sb}>
        <MyText style={{ fontSize: 16 }}>
          Задание: {state_sets.setCollection.task}
        </MyText>
        <Button title="Выход" onPress={exitSet} />
      </View>

      {!state_aggregation.modal_printer_flag ? (
        <>
          {async_state.scan_camera ? (
            <>
              <QRScan scanFunc={checkDM}>
                <MyText>
                  Набор будет собран автоматически, после полной сборки
                </MyText>
                <SetsInfo message={message} clsMsg={clsMsg} />
              </QRScan>
            </>
          ) : (
            <>
              <BroadcastReceiverScaner scanFunc={checkDM} />

              <MyText>
                Набор будет собран автоматически, после полной сборки
              </MyText>
              <SetsInfo message={message} clsMsg={clsMsg} />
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
});

export default SetNew;
