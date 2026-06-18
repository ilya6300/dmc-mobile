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
import { ModeAggregatePrinter } from '../agregation/ModeAggregatePrinter';
import { BtnStyle } from '../UI/buttons/BtnStyle';
import { BackHandlerComponent } from '../UI/BackHandlerComponent';
import { TipografiyaAggrInfo } from '../agregation/TipografiyaAggrInfo';

const SetNew = observer(({ setNewSet }) => {
  const [message, setMessage] = useState('');
  const [clsMsg, setClsMsg] = useState('');
  const [queryAggrTypografiya, setQueryAggrTypografiya] = useState(false);

  useLayoutEffect(() => {
    apiRequest.updateTask(state_aggregation.aggregationCollection.task, {
      status: 61,
    });
    setQueryAggrTypografiya(async_state.aggr_tipografiya);
    state_aggregation.setParameters('reprint', false);
    state.setStatusBar(false);
    console.log(
      'Параметр модальное окно принтера: ',
      state_aggregation.modal_printer_flag ? 'включен' : 'отключен',
    );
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
      if (resDM && JSON.stringify(resDM) !== '{}') {
        const checkGTIN = state_sets.setCollection.set.find(
          g => g.gtin === resDM.gtin,
        );
        if (resDM.status !== 60 && resDM.status !== 80) {
          resultError(
            `Неподходящий статус. Статус КМ ${resDM.status}. Коды должны быть нанесены или введены в оборот`,
          );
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
      } else {
        resultError(
          `Код не найден в базе данных или отсканирован не штучный код маркировки`,
        );
        return result;
      }
    } catch (e) {
      console.error(e);
    }
  };

  const exitSet = () => {
    apiRequest.updateTask(state_aggregation.aggregationCollection.task, {
      status: 60,
    });
    state_aggregation.setParameters('modal_printer_flag', false);
    state.setStatusBar(true);
    setNewSet(false);
  };

  const checkDM = async dm_id => {
    if (
      state_sets.setCollection.counter === state_sets.setCollection.size &&
      !async_state.aggr_tipografiya
    )
      return;
    if (!state.scan_allowed || state_aggregation.modal_printer_flag) return;
    try {
      const result = await checkDmSet(dm_id.dm);
      if (!result.isError) {
        const res = state_sets.addCountSet(result);
        if (res) {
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
      { type: 'sets' },
    );
    if (res) {
      state_sets.clearSet();
    }
  };

  const completeSet = async () => {
    apiRequest.updateTask(state_aggregation.aggregationCollection.task, {
      status: 62,
    });
    state_aggregation.setParameters('modal_printer_flag', false);
    state.setStatusBar(true);
    setNewSet(false);
  };

  const completePrinting = async aggr_id => {
    const print = await state_scan_code.completePrinting(
      aggr_id,
      state_aggregation.aggregationCollection.level,
    );
    if (print.status === 200) {
      nextAggregationFunc();
      state_aggregation.setModalPrinterFlag(false);
    }
  };

  if (queryAggrTypografiya) {
    return (
      <TipografiyaAggrInfo setQueryAggrTypografiya={setQueryAggrTypografiya} />
    );
  }
  return (
    <View style={[PublicCss.styles.containerAgregation, {}]}>
      <BackHandlerComponent />

      <View style={PublicCss.styles.btnContainer_sb}>
        <BtnStyle
          title="Завершить"
          style={{ width: state.wDisplay * 0.4 }}
          onPress={completeSet}
          disabled={state.visibleSetting}
        />
        <BtnStyle
          title="Выход"
          style={{ width: state.wDisplay * 0.4 }}
          onPress={exitSet}
          disabled={state.visibleSetting}
        />
      </View>
      <ModeAggregatePrinter height={state.hDisplay * 0.35} />
      <MyText style={{ fontSize: 16 }}>
        Задание: {state_sets.setCollection.task}
      </MyText>

      {!state_aggregation.modal_printer_flag ? (
        async_state.scan_camera ? (
          <View style={PublicCss.styles.listContainer}>
            <QRScan scanFunc={checkDM}>
              <SetsInfo message={message} clsMsg={clsMsg} />
            </QRScan>
          </View>
        ) : (
          <View style={PublicCss.styles.listContainer}>
            <BroadcastReceiverScaner scanFunc={checkDM} />

            <SetsInfo message={message} clsMsg={clsMsg} />
          </View>
        )
      ) : (
        <ModalPrinting
          lvl={state_aggregation.aggregationCollection.level}
          completePrinting={completePrinting}
          nextAggregationFunc={nextAggregationFunc}
        />
      )}
    </View>
  );
});

export default SetNew;
