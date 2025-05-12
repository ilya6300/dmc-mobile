import {View, Text, Button, StyleSheet, ScrollView} from 'react-native';
import React, {useEffect, useState} from 'react';
import {MyText} from '../UI/MyText';
import PublicCss from '../../style/PublicCss';
import state_sets from '../service/state/state_sets';
import {ProgressBarSeccess} from '../UI/ProgressBarSeccess';
import async_state from '../service/state/async_state';
import {BroadcastReceiverScaner} from '../scanning/BroadcastReceiverScaner';
import QRScan from '../scanning/QRScan';
import apiRequest from '../service/api/api.request';
import state_debug from '../service/state/state_debug';
import state from '../service/state/state';
import {error, tasksGreen} from '../../style/var_style';
import {observer} from 'mobx-react-lite';
import {ItemCheckDm} from '../agregation/ItemCheckDm';
import audio_state from '../service/state/audio_state';
import state_aggregation from '../service/state/state_aggregation';
import {ModalPrinting} from '../agregation/ModalPrinting';

const SetNew = observer(({setNewSet}) => {
  const [message, setMessage] = useState('');
  const [clsMsg, setClsMsg] = useState('');

  // useEffect(() => {}, []);

  const checkDmSet = async dm_id => {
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
        console.log(resDM);
        const checkGTIN = state_sets.setCollection.set.find(
          g => g.gtin === resDM.gtin,
        );
        if (JSON.stringify(resDM) === '{}') {
          if (!state.error_ping) {
            resultError(`КМ в БД не найдена`);
          } else {
            resultError(`Нет подключения к БД`);
          }
          return result;
        }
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
          // result = {
          //   ...result,
          //   _dm: dm_id,
          //   gtin: resDM.gtin,
          // };

          console.log('checkGTIN', checkGTIN);
          return result;
        }
      }
    } catch (e) {
      console.error(e);
    }
  };

  const checkDM = async dm_id => {
    if (!state.scan_allowed) return;
    try {
      const result = await checkDmSet(dm_id);
      if (!result.isError) {
        console.log('ok!');
        const res = state_sets.addCountSet(result);
        if (res) {
          if (async_state.control_print_sets) {
            state_aggregation.setParameters(
              'state_aggregation.modal_printer_flag',
              true,
            );
          }
          setMessage(`КМ ${dm_id} успешно добавлен в набор`);
          setClsMsg(tasksGreen);
        } else {
          nextAggregationFunc();
        }
        console.log(
          'state_aggregation.aggregationCollection.group',
          state_aggregation.aggregationCollection.group,
        );
      }
    } catch (e) {
      console.error(e);
    }
  };

  const SetsInfo = observer(() => {
    return (
      <View style={styles.containerListAgregate}>
        <MyText>Набор будет собран автоматически, после полной сборки</MyText>
        <MyText
          style={{
            fontSize: 19,
            marginTop: 5,
            // marginBottom: 15,
            textAlign: 'center',
          }}>
          {state_sets.setCollection.name}
        </MyText>
        <Text style={{color: clsMsg}}>{message}</Text>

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
          Наборов собрано{' '}
          {state_aggregation.aggregationCollection.complete_size_aggregat} из{' '}
          {state_sets.setCollection.size}
        </MyText>
        <ScrollView
        // contentContainerStyle={{paddingBottom: 20}}
        // scrollEventThrottle={16}
        >
          {state_sets.setCollection.set.map(s => (
            <View key={s.gtin}>
              {s.data.map(agrdm => (
                <ItemCheckDm key={agrdm.dm} agrdm={agrdm} />
              ))}
            </View>
          ))}
        </ScrollView>
      </View>
    );
  });

  const nextAggregationFunc = async () => {
    console.log('1111');
    const res = await state_aggregation.nextAggregation();
    if (res) {
      await state_aggregation.setCompleteSizeAggregation();
      state_sets.clearSet();
    }

    // await state_aggregation.resetCountAggr();
    // Завершить задание {s.data.length} из {s.amount}
  };

  const completePrinting = aggr_id => {
    if (aggr_id !== state_aggregation.aggregationCollection.aggr_dm) {
      return state.visibleMessageServer(
        true,
        'Отсканирован неверный код. Для продолжения отсканируйте КМ текущего набора. Если КМ не распечатан или потерян, распечатайте повторно',
      );
    }

    nextAggregationFunc();
    state_aggregation.setModalPrinterFlag(false);
  };

  return (
    <View style={PublicCss.styles.containerAgregation}>
      <View style={PublicCss.styles.btnContainer_sb}>
        <MyText style={{fontSize: 16}}>
          Задание: {state_sets.setCollection.task}
        </MyText>
        <Button title="Выход" onPress={() => setNewSet(false)} />
      </View>

      {!state_aggregation.modal_printer_flag ? (
        <>
          {state_aggregation.scan_camera &&
          !state_aggregation.modal_printer_flag ? (
            <>
              <QRScan scanFunc={checkDM}>
                <SetsInfo />
              </QRScan>
            </>
          ) : (
            <>
              {!state_aggregation.modal_printer_flag ? (
                <BroadcastReceiverScaner scanFunc={checkDM} />
              ) : (
                <></>
              )}
              <SetsInfo />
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

const styles = StyleSheet.create({
  containerListAgregate: {
    flex: 1,
    width: '100%',
  },
});
