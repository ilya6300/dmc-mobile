import { View, Text, StyleSheet } from 'react-native';
import React, { useEffect, useState } from 'react';
import { GrayInfo } from '../UI/GrayInfo';
import QRScan from '../scanning/QRScan';
import { Agregation } from './Agregation';
import state from '../service/state/state';
import { BroadcastReceiverScaner } from '../scanning/BroadcastReceiverScaner';
import async_state from '../service/state/async_state';
import { observer } from 'mobx-react-lite';
import state_aggregation from '../service/state/state_aggregation';
import { AggregationPatch } from './AggregationPatch';
import { AggregationCheck } from './AggregationCheck';
import apiRequest from '../service/api/api.request';
import { AgregationSpeed } from './AgregationSpeed';
import Modal6080on from '../UI/Modal6080on';
import checkDm from './check.dm';
import state_task from '../service/state/state_task';

export const AgregationStart = observer(({ setHeaderVisible, setLocation }) => {
  const [agregationNew, setAgregationNew] = useState(false);
  const [agregationPatch, setAgregationPatch] = useState(false);
  const [agregationCheck, setAgregationCheck] = useState(false);
  const [_agregationSpeed, setAgregationSpeed] = useState(false);
  const [agrCode, setAgrCode] = useState('');

  // тест
  // useEffect(() => {
  //   openAgregation({dm: '0103665585002190215*SgNS:ZeJpes', tail: '93dGVz'});
  // }, []);
  //

  useEffect(() => {
    state_aggregation.setParameters('agregationLoading', false);
  }, []);

  const openAgregation = async dm_id => {
    state_aggregation.setParameters('ignor_tasks', false);
    try {
      let _dm_id;
      if (_dm_id === dm_id.dm) {
        return;
      }
      _dm_id = dm_id.dm;
      setTimeout(() => {
        _dm_id = '';
      }, 1000);
      const res = await state_aggregation.createListAgrehate(
        dm_id.dm,
        dm_id.tail,
      );
      if (state.server_status !== 200) {
        return;
      }
      // if (res === null && state_aggregation.type_aggretion !== 'new') {
      //   return state.visibleMessageServer(
      //     true,
      //     'Не удалось начать работать с агрегатом',
      //   );
      // }

      // if (!res) {
      //   state.visibleMessageServer(
      //     true,
      //     'Это последний уровень агрегации, последующая сборка невозможна.',
      //   );
      //   return;
      // }
      setAgrCode(dm_id.dm);
      setAgregationPatch(false);
      setAgregationNew(false);
      setAgregationCheck(false);
      setAgregationSpeed(false);
      state.setScanAllowed(true);
      if (
        state_task.task_status > 90 &&
        state_aggregation.type_aggretion !== 'check'
      ) {
        return state.visibleMessageServer(
          true,
          'Задание завершено, работа с агрегатом запрещёна',
        );
      }

      if (state_aggregation.aggr_dm_status === false) {
        return state.setScanAllowed(false);
      } else if (state_aggregation.type_aggretion === 'new') {
        const res = await checkDm.checkAggregation(dm_id.dm, false);

        const parent =
          res._dm.parent_id !== undefined
            ? res._dm?.parent_id
            : res._dm?.aggregate;
        if (parent !== null && parent !== '')
          return state.visibleMessageServer(true, 'Код уже агрегирован');
        if (
          state_aggregation.structure_list_aggregation.length - 1 ===
            res._dm.level ||
          state_aggregation.structure_list_aggregation.length === 0
        ) {
          return state.visibleMessageServer(
            true,
            'Это последний уровень агрегации, последующая сборка невозможна.',
          );
        }

        if (!res.isError) {
          state_aggregation.setParameters('agregationLoading', true);
          setAgregationNew(true);
        } else {
          return state.visibleMessageServer(true, res.error);
        }
      } else if (state_aggregation.type_aggretion === 'patch') {
        const res = await checkDm.checkAggregation(dm_id.dm, true);

        if (res._dm.aggregate === null || res._dm.aggregate === '') {
          return state.visibleMessageServer(
            true,
            'Отсканированный код является штучным кодом, а не агрегатом.',
          );
        }
        if (!res.isError) {
          state_aggregation.setParameters('agregationLoading', true);
          setAgregationPatch(true);
        } else {
          return state.visibleMessageServer(true, res.error);
        }
      } else if (state_aggregation.type_aggretion === 'speed') {
        const res = await checkDm.checkAggregation(dm_id.dm, true);

        if (res._dm.aggregate === null || res._dm.aggregate === '') {
          return state.visibleMessageServer(
            true,
            'Отсканированный код является штучным кодом, а не агрегатом.',
          );
        }
        if (!res.isError) {
          state_aggregation.setParameters('agregationLoading', true);
          setAgregationSpeed(true);
        } else {
          return state.visibleMessageServer(true, res.error);
        }
      } else if (state_aggregation.type_aggretion === 'check') {
        const check = await apiRequest.getAggregationID(dm_id.dm);
        if (JSON.stringify(check) !== '{}' && check !== undefined) {
          setAgregationCheck(true);
        } else {
          return state.visibleMessageServer(true, 'Код не является агрегатом.');
        }
      }
    } catch (e) {
      console.error('openAgregation error', e);
    }
  };

  const allow6080 = () => {
    if (state_aggregation.type_aggretion === 'new') {
      state.setParameters('modal_60_80', false);
      setAgregationNew(true);
    }
    if (state_aggregation.type_aggretion === 'patch') {
      state.setParameters('modal_60_80', false);
      setAgregationPatch(true);
    }
    if (state_aggregation.type_aggretion === 'check') {
      state.setParameters('modal_60_80', false);
      setAgregationCheck(true);
    }
    if (state_aggregation.type_aggretion === 'speed') {
      state.setParameters('modal_60_80', false);
      setAgregationSpeed(true);
    }
  };

  useEffect(() => {
    state_aggregation.resetCountAggr();
    if (state_aggregation.type_aggretion === 'new') {
      setLocation('Сбор агрегата');
    }
    if (state_aggregation.type_aggretion === 'patch') {
      setLocation('Изменить агрегат');
    }
    if (state_aggregation.type_aggretion === 'check') {
      setLocation('Проверить агрегат');
    }
    if (state_aggregation.type_aggretion === 'speed') {
      setLocation('Быстрое изменение');
    }
  }, []);

  if (
    !agregationNew &&
    !agregationPatch &&
    !agregationCheck &&
    !_agregationSpeed
  ) {
    return (
      <View style={styles.containerAgregation}>
        {state.modal_60_80 ? (
          <Modal6080on
            ok={allow6080}
            cancel={() => state.setParameters('modal_60_80', false)}
          />
        ) : (
          <></>
        )}
        {async_state.scan_camera ? (
          <QRScan scanFunc={openAgregation}>
            {state_aggregation.type_aggretion === 'new' ? (
              <Text style={styles.infoText}>
                Отсканируйте код агрегации, начала сбора агрегации
              </Text>
            ) : state_aggregation.type_aggretion === 'patch' ? (
              <Text style={styles.infoText}>
                Отсканируйте код агрегата, чтобы изменить уже существующий
                состав (Отбраковать, изьять, добавить).
              </Text>
            ) : state_aggregation.type_aggretion === 'speed' ? (
              <View>
                <Text style={styles.infoText}>
                  Отсканируйте код агрегата, чтобы изменить уже существующий
                  состав (Отбраковать, изьять, добавить).
                </Text>
                <Text style={styles.infoText}>
                  Быстрый режим позволяет изменять состав, мгновенно отсанировав
                  код
                </Text>
              </View>
            ) : (
              <Text style={styles.infoText}>
                Отсканируйте код агрегата, чтобы проверить этот агрегат
              </Text>
            )}
          </QRScan>
        ) : (
          <View style={styles.containerScaner}>
            <BroadcastReceiverScaner scanFunc={openAgregation} />
            {state_aggregation.type_aggretion === 'new' ? (
              <GrayInfo text="Отсканируйте код агрегации, начала сбора агрегации" />
            ) : state_aggregation.type_aggretion === 'patch' ? (
              <GrayInfo
                text="Отсканируйте код агрегата, чтобы изменить уже существующий
                состав (Отбраковать, изьять, добавить)."
              />
            ) : state_aggregation.type_aggretion === 'speed' ? (
              <View style={{ gap: 20 }}>
                <GrayInfo
                  text="Отсканируйте код агрегата, чтобы изменить уже существующий
                  состав (Отбраковать, изьять, добавить)."
                />
                <GrayInfo text="Быстрый режим позволяет мгновенно изымать или добавлять в агрегат, отсканировав код" />
              </View>
            ) : (
              <GrayInfo text="Отсканируйте код агрегата, чтобы проверить этот агрегат" />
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
        // setHeaderVisible={setHeaderVisible}
        setAgregationNew={setAgregationNew}
        setAgrCode={setAgrCode}
      />
    );
  }
  if (agregationPatch) {
    return (
      <AggregationPatch
        agrCode={agrCode}
        // setHeaderVisible={setHeaderVisible}
        setAgregationPatch={setAgregationPatch}
        setAgrCode={setAgrCode}
      />
    );
  }
  if (agregationCheck) {
    return (
      <AggregationCheck
        agrCode={agrCode}
        // setHeaderVisible={setHeaderVisible}
        setAgregationCheck={setAgregationCheck}
        setAgrCode={setAgrCode}
      />
    );
  }
  if (_agregationSpeed) {
    return (
      <AgregationSpeed
        agrCode={agrCode}
        // setHeaderVisible={setHeaderVisible}
        setAgrCode={setAgrCode}
        setAgregationSpeed={setAgregationSpeed}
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
