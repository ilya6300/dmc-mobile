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
import state_status from '../service/state/state_status';
import ModalUI_noAbs_v1 from '../UI/modal/ModalUI_noAbs_v1';
import PublicCss from '../../style/PublicCss';
import { BtnStyle } from '../UI/buttons/BtnStyle';
import { ListTaskAggregation } from './ListTaskAggregation';
import { QueryAggregationLevelChoice } from './QueryAggregationLevelChoice';
import { QueryAggregationWorkLevelChoice } from './QueryAggregationWorkLevelChoice';
import {
  hasNextAggregationLevel,
  shouldPromptAggregationWorkLevelChoice,
} from './aggregationBuild.utils';

export const AgregationStart = observer(({ setLocation }) => {
  const [agregationNew, setAgregationNew] = useState(false);
  const [agregationPatch, setAgregationPatch] = useState(false);
  const [agregationCheck, setAgregationCheck] = useState(false);
  const [_agregationSpeed, setAgregationSpeed] = useState(false);
  const [allowedPatchClosedTaskFlag, setAllowedPatchClosedTaskFlag] =
    useState(false);
  const [agrCode, setAgrCode] = useState('');
  // Флаг открытия списка агрегаций
  const [agregationListOpen, setAgregationListOpen] = useState(false);
  const [showWorkLevelChoice, setShowWorkLevelChoice] = useState(false);
  const [showLevelChoice, setShowLevelChoice] = useState(false);

  useEffect(() => {
    state_aggregation.setParameters('agregationLoading', false);
    if (state_aggregation.type_aggretion === 'new') {
      state_aggregation.resetAggregationBuildMode();
    }
  }, []);

  const applyBuildTargetLevel = targetLevel => {
    const L = state_aggregation.aggregationCollection.level;
    state_aggregation.setAggregationBuildTargetLevel(targetLevel);
    state_aggregation.setAggregationBuildActiveLvl(L);
    if (Number(targetLevel) === Number(L)) {
      state_aggregation.clearGroupAggregationParent();
    }
  };

  const checkAndPreaggr = dm => {
    return (
      state_aggregation.type_aggretion !== 'check' && !checkDm.checkPreaggr(dm)
    );
  };

  const openWorkAreaNew = () => {
    setShowLevelChoice(false);
    setAgregationNew(true);
  };

  const openTargetLevelChoiceOrWorkArea = () => {
    const L = state_aggregation.aggregationCollection.level;
    const structure = state_aggregation.structure_list_aggregation;
    if (hasNextAggregationLevel(structure, L)) {
      setShowLevelChoice(true);
      return;
    }
    applyBuildTargetLevel(L);
    openWorkAreaNew();
  };

  const finalizeOpenNewAggregation = () => {
    openTargetLevelChoiceOrWorkArea();
  };

  const handleReadyToOpenWorkAreaFromTaskList = () => {
    const structure = state_aggregation.structure_list_aggregation;
    if (shouldPromptAggregationWorkLevelChoice(structure)) {
      setShowWorkLevelChoice(true);
      return;
    }
    openTargetLevelChoiceOrWorkArea();
  };

  const applyWorkLevelFromTaskList = async workLevel => {
    const taskId = state_aggregation.aggregationCollection.task;
    state_aggregation.aggregationCollection.level = workLevel;
    const group = await state_aggregation.getInfoThisAggregate(taskId);
    if (!group) {
      state.visibleMessageServer(
        false,
        'Не удалось применить уровень сборки. Попробуйте ещё раз.',
      );
      setShowWorkLevelChoice(false);
      state_aggregation.setParameters('agregationLoading', false);
      return;
    }
    setShowWorkLevelChoice(false);
    openTargetLevelChoiceOrWorkArea();
  };

  const openNewModeAfterChecks = async code => {
    await checkDm.checkResultCodeAggregate(code, false);
    if (state_status.status_dm.error) {
      return;
    }
    state_aggregation.setParameters('agregationLoading', true);
    if (state.modal_60_80) {
      return;
    }
    finalizeOpenNewAggregation();
  };

  const funcOpenAggregate = async (type_aggretion, code, boolean, setFunc) => {
    if (state_status.status_dm.error) return;
    if (
      state_aggregation.type_aggretion === type_aggretion &&
      state_aggregation.type_aggretion !== 'check'
    ) {
      await checkDm.checkResultCodeAggregate(code, boolean);

      if (!state_status.status_dm.error) {
        state_aggregation.setParameters('agregationLoading', true);
        if (state.modal_60_80) {
          return;
        }
        setFunc(true);
      }
    }
    if (state_aggregation.type_aggretion === 'check') {
      const check = await apiRequest.getAggregationID(code);

      if (check?.status === 50) {
        return state.visibleMessageServer(true, 'Код отбракован');
      }
      if (
        state_aggregation.aggregationCollection.group.length === 0 &&
        JSON.stringify(check) !== '{}' &&
        check !== undefined
      ) {
        return state.visibleMessageServer(true, 'У кода агрегата нет вложений');
      }

      if (JSON.stringify(check) !== '{}' && check !== undefined) {
        setAgregationCheck(true);
      } else {
        return state.visibleMessageServer(true, 'Код не является агрегатом.');
      }
    }
  };

  const openAgregation = async dm_id => {
    if (agregationListOpen) return;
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
      await state_aggregation.createListAgrehate(dm_id.dm, dm_id.tail);
      if (state.server_status !== 200) {
        return;
      }
      if (
        state_aggregation.aggregationCollection.error_state &&
        checkAndPreaggr(dm_id)
      ) {
        return state.visibleMessageServer(
          false,
          'Нельзя взять задание в работу, если задание содержит ошибки!',
        );
      }
      // проверка на набор
      if (
        state_aggregation.aggregationCollection.type_product === 'BUNDLE' &&
        state_aggregation.aggregationCollection.level === 0
      ) {
        return state.visibleMessageServer(true, 'Изменять наборы запрещено!');
      }
      setAgrCode(dm_id.dm);
      setAgregationPatch(false);
      setAgregationNew(false);
      setAgregationCheck(false);
      setAgregationSpeed(false);
      state.setScanAllowed(true);

      if (
        (state_task.task_status > 90 &&
          state_aggregation.type_aggretion !== 'check' &&
          state_aggregation.aggregationCollection.marking_system !== 'UT') ||
        (state_task.task_status > 90 &&
          state_aggregation.aggregationCollection.marking_system === 'UT' &&
          state_aggregation.type_aggretion !== 'patch' &&
          state_aggregation.type_aggretion !== 'check' &&
          !async_state.aggr_60_80)
      ) {
        if (
          state_aggregation.aggregationCollection.marking_system !== 'UT' &&
          state_aggregation.type_aggretion === 'patch' &&
          async_state.aggr_60_80
        ) {
          return setAllowedPatchClosedTaskFlag(true);
        } else {
          return state.visibleMessageServer(
            false,
            'Задание завершено, работа с агрегатом запрещена. Если хотите изменить текущий агрегат, включите настройку позволяющую изменять коды уже введённые в оборот и воспользуйтесь "Изменением агрегата"',
          );
        }
      }
      // Проверка на статус задания не 16 и 17
      if (
        (state_task.task_status === 16 && checkAndPreaggr(dm_id)) ||
        (state_task.task_status === 17 && checkAndPreaggr(dm_id))
      ) {
        return state.visibleMessageServer(
          false,
          'Нельзя взять задание в работу, если в задании отправляются агрегаты в ЧЗ',
        );
      }
      if (state_aggregation.aggr_dm_status === false) {
        return state.setScanAllowed(false);
      } else {
        if (state_aggregation.type_aggretion === 'new') {
          await openNewModeAfterChecks(dm_id.dm);
        } else {
          funcOpenAggregate('new', dm_id.dm, false, setAgregationNew);
        }
        funcOpenAggregate('patch', dm_id.dm, true, setAgregationPatch);
        funcOpenAggregate('speed', dm_id.dm, false, setAgregationSpeed);
        funcOpenAggregate('check', dm_id.dm, false, setAgregationCheck);
      }
    } catch (e) {
      console.error('openAgregation error', e);
    }
  };

  useEffect(() => {
    const pendingCode = state_aggregation.consumePendingSearchOpenCode();
    if (pendingCode && state_aggregation.type_aggretion === 'speed') {
      openAgregation({ dm: pendingCode, tail: true });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps -- одноразовый pending при входе из поиска
  }, []);

  const allow6080 = () => {
    if (state_aggregation.type_aggretion === 'new') {
      state.setParameters('modal_60_80', false);
      finalizeOpenNewAggregation();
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

  const cancel6080 = () => {
    state_aggregation.setParameters('agregationLoading', false);
    state.setParameters('modal_60_80', false);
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

  const openFinishedTask = async () => {
    funcOpenAggregate('patch', agrCode, true, setAgregationPatch);
    funcOpenAggregate('speed', agrCode, true, setAgregationSpeed);
    setAllowedPatchClosedTaskFlag(false);
  };

  const NewAggregation = () => {
    if (!agregationListOpen) {
      return async_state.scan_camera ? (
        <View style={PublicCss.styles.h100Sb}>
          <View></View>
          <Text style={styles.infoText}>
            Отсканируйте код агрегации, начала сбора агрегации
          </Text>
          <BtnStyle
            style={{ width: state.wDisplay * 0.8 }}
            title="Выбрать задание"
            onPress={() => setAgregationListOpen(true)}
          />
        </View>
      ) : (
        <View style={PublicCss.styles.h100Sb}>
          <View></View>
          <GrayInfo text="Отсканируйте код агрегации, начала сбора агрегации" />
          <BtnStyle
            style={{ width: state.wDisplay * 0.8 }}
            title="Выбрать задание"
            onPress={() => setAgregationListOpen(true)}
          />
        </View>
      );
    } else {
      return (
        <ListTaskAggregation
          setAgregationListOpen={setAgregationListOpen}
          onReadyToOpenWorkArea={handleReadyToOpenWorkAreaFromTaskList}
        />
      );
    }
  };

  if (showWorkLevelChoice && state_aggregation.type_aggretion === 'new') {
    return (
      <View style={styles.containerAgregation}>
        <QueryAggregationWorkLevelChoice
          onSelect={applyWorkLevelFromTaskList}
          onCancel={() => {
            setShowWorkLevelChoice(false);
            state_aggregation.setParameters('agregationLoading', false);
            state_aggregation.resetAggregationBuildMode();
          }}
        />
      </View>
    );
  }

  if (showLevelChoice && state_aggregation.type_aggretion === 'new') {
    return (
      <View style={styles.containerAgregation}>
        <QueryAggregationLevelChoice
          onSelect={targetLevel => {
            applyBuildTargetLevel(targetLevel);
            openWorkAreaNew();
          }}
          onCancel={() => {
            setShowLevelChoice(false);
            state_aggregation.setParameters('agregationLoading', false);
            state_aggregation.resetAggregationBuildMode();
          }}
        />
      </View>
    );
  }

  if (allowedPatchClosedTaskFlag) {
    return (
      <View style={styles.containerAgregation}>
        <ModalUI_noAbs_v1
          text="Внимание! Задание завершено! Коды по нему введены в оборот (если закрытие было не принудительное). Изменяя состав агрегата, состав не изменится в честном знаке"
          ok={openFinishedTask}
          cancel={() => setAllowedPatchClosedTaskFlag(false)}
        />
      </View>
    );
  }

  if (
    !agregationNew &&
    !agregationPatch &&
    !agregationCheck &&
    !_agregationSpeed
  ) {
    return (
      <View style={PublicCss.styles.containerAgregation}>
        {state.modal_60_80 ? (
          <Modal6080on ok={allow6080} cancel={cancel6080} />
        ) : null}
        {async_state.scan_camera ? (
          <QRScan
            scanFunc={openAgregation}
            forceSingleScan={async_state.array_scan_camera}
          >
            {state_aggregation.type_aggretion === 'new' ? (
              <NewAggregation />
            ) : state_aggregation.type_aggretion === 'patch' ? (
              <Text style={styles.infoText}>
                Отсканируйте код агрегата, чтобы изменить уже существующий
                состав (Изьять, добавить).
              </Text>
            ) : state_aggregation.type_aggretion === 'speed' ? (
              <View>
                <Text style={styles.infoText}>
                  Отсканируйте код агрегата, чтобы изменить уже существующий
                  состав (Изьять, добавить).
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
              <NewAggregation />
            ) : state_aggregation.type_aggretion === 'patch' ? (
              <GrayInfo
                text="Отсканируйте код агрегата, чтобы изменить уже существующий
                состав (Изьять, добавить)."
              />
            ) : state_aggregation.type_aggretion === 'speed' ? (
              <View style={{ gap: 20 }}>
                <GrayInfo
                  text="Отсканируйте код агрегата, чтобы изменить уже существующий
                  состав (Изьять, добавить)."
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
    height: state.hDisplay,
    alignItems: 'center',
    gap: 10,
    width: state.wDisplay,
    position: 'relative',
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
