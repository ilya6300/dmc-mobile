import { View, Text, Button, StyleSheet } from 'react-native';
import React, { useLayoutEffect, useState } from 'react';
// import {
//   hideNavigationBar,
//   showNavigationBar,
// } from 'react-native-navigation-bar-color';
import state_aggregation from '../service/state/state_aggregation';
import PublicCss from '../../style/PublicCss';
import audio_state from '../service/state/audio_state';
import { error, tasksGreen } from '../../style/var_style';
import { MyText } from '../UI/MyText';
import { BackHandlerComponent } from '../UI/BackHandlerComponent';
import { ListChecAgrDm } from './ListChecAgrDm';
import { observer } from 'mobx-react-lite';
import state from '../service/state/state';
import QRScan from '../scanning/QRScan';
import async_state from '../service/state/async_state';
import { BroadcastReceiverScaner } from '../scanning/BroadcastReceiverScaner';
import { ProgressBarSeccess } from '../UI/ProgressBarSeccess';
import checkDm from './check.dm';
import apiRequest from '../service/api/api.request';
import Modal6080on from '../UI/Modal6080on';
import IgnorTasksModal from './IgnorTasksModal';
import IgnoreTasks from './IgnoreTasks';
import state_scan_code from '../service/state/state_scan_code';

export const AgregationSpeed = observer(({ setAgregationSpeed, agrCode }) => {
  const [dubleAgregate, setDubleAgregate] = useState(agrCode);
  const [duble, setDuble] = useState('');
  const [valueDM, setValueDM] = useState('');
  const [clsMsg, setClsMsg] = useState('');
  const [message, setMessage] = useState('');
  const [messageModal, setMessageModal] = useState('');
  const [flagMessageModal, setFlagMessageModal] = useState(false);
  const [removeFlagModal, setRemoveFlagModal] = useState(false);
  const [modalTadkCkeckFlag, setModalTadkCkeckFlag] = useState(false);

  useLayoutEffect(() => {
    state.setStatusBar(false);
  }, []);

  const addOk = dm => {
    try {
      scanSeccess(`КМ ${dm.dm} добавлен в агрегат`);
      state_aggregation.addDMGroup(
        { dm: dm.dm_id ? dm.dm_id : dm.dm, check: true, new: true },
        dm.tail,
      );
      state.setScanAllowed(true);
      updateParent(dm.dm_id ? dm.dm_id : dm.dm, agrCode);
    } catch (e) {
      console.error('addOk', e);
    }
  };

  const AgregateInfo = observer(() => {
    return (
      <View style={styles.containerAgregateInfo}>
        <BackHandlerComponent />
        {!state_aggregation.save_ignor_tasks && modalTadkCkeckFlag ? (
          <IgnorTasksModal
            funcOk={() => addOk(valueDM)}
            setModalTadkCkeckFlag={setModalTadkCkeckFlag}
          />
        ) : (
          <></>
        )}
        <IgnoreTasks setModalTadkCkeckFlag={setModalTadkCkeckFlag} />
        <ProgressBarSeccess
          counter={state_aggregation.aggregationCollection.group.length}
          size={state_aggregation.aggregationCollection.size}
        >
          <MyText style={styles.agregateText}>
            Собрано{' '}
            {!async_state.mode_scan_unit
              ? state_aggregation.aggregationCollection.group.length
              : state_aggregation.aggregationCollection.group.length -
                calcMinusUnit()}{' '}
            из {state_aggregation.aggregationCollection.size}
          </MyText>
        </ProgressBarSeccess>
        <MyText style={{ color: clsMsg }}>{message}</MyText>
        <ListChecAgrDm height={state.hDisplay * 0.55} />
      </View>
    );
  });

  const calcMinusUnit = () => {
    const unitCollection = state_aggregation.aggregationCollection.group.filter(
      dm => dm.check && !dm.new,
    );
    return unitCollection.length;
  };

  const closedFinishedModal = () => {
    state_aggregation.setParameters('agregationLoading', false);
    state_aggregation.resetCountAggr();
    setAgregationSpeed(false);
    state.setStatusBar(true);
  };

  const updateParent = async (dm_id, _value) => {
    // console.log('updateParentupdateParent 1', _value);
    let value = _value;
    if (value?.length === 20 || value?.length === 18) {
      const res = await apiRequest.getAggregationID(value);
      if (res) {
        value = res.unit_id;
      }
    }

    if (state_aggregation.aggregationCollection.level === 0) {
      // console.log('updateParentupdateParent 2', value);

      apiRequest.patchDM(
        dm_id,
        { aggregate: value },
        'test',
        state_aggregation.aggregationCollection.task,
      );
    } else {
      apiRequest.upDateAggregationID(dm_id, { parent_id: value });
    }
  };

  const responsHandler = async (res, dm_id) => {
    setFlagMessageModal(false);
    if (!res.isError) {
      return true;
    } else {
      state.setScanAllowed(true);
      return scanError(`${res.error}`);
    }
  };
  const checkNewDM = async dm_id => {
    const res = await checkDm.checkAggregation(dm_id, true);
    return await responsHandler(res, dm_id);
  };

  const checkDM = async dm_id => {
    if (!state.scan_allowed) return;
    if (dm_id.dm === dubleAgregate) {
      return state.setScanAllowed(true);
    }
    if (state_aggregation.aggregationCollection.aggr_gtin === dm_id.dm) {
      return state.setScanAllowed(true);
    }
    setValueDM(dm_id);
    setDuble(dm_id.dm);
    const dmID = state_aggregation.aggregationCollection.group.find(
      dm =>
        dm.dm === dm_id.dm || dm.dm === state_scan_code.checkSsccOr(dm_id.dm),
    );

    if (dmID) {
      if (async_state.check_modal_speed_aggr) {
        setRemoveFlagModal(true);
        setMessageModal(
          `Вы уверены, что хотите изъять код ${dm_id.dm} из агрегата`,
        );
        state.setScanAllowed(false);
        setFlagMessageModal(true);
      } else {
        removeParentControl(dm_id, null);
        // await updateParent(dm_id.dm, null);
        // state_aggregation.removeDMGroup(dm.dm);
        // state.setScanAllowed(true);
      }
    } else {
      setRemoveFlagModal(false);
      if (
        state_aggregation.aggregationCollection.group.length -
          calcMinusUnit() >=
        state_aggregation.aggregationCollection.size
      ) {
        state.setScanAllowed(true);
        return scanError('Текущий агрегат полон, добавить невозможно');
      }

      const check = await checkNewDM(dm_id.dm);
      if (check) {
        if (async_state.check_modal_speed_aggr) {
          setMessageModal(
            `Вы уверены, что хотите добавить код ${dm_id.dm} в текущий агрегата`,
          );
          setTimeout(() => {
            state.setScanAllowed(false);
          }, 150);
          setFlagMessageModal(true);
        } else {
          console.log('dm_id.dm', dm_id);
          // scanSeccess(`КМ ${dm_id.dm} добавлен в агрегат`);
          // await updateParent(dm_id, agrCode);
          // state_aggregation.addDMGroup(
          //   { dm: dm_id.dm, check: true, new: true },
          //   dm_id.tail,
          // );
          // state.setScanAllowed(true);
          addOk(dm_id);
        }
      }
    }
  };

  const removeParentControl = async (dm, value) => {
    await updateParent(dm.dm, value);
    state_aggregation.removeDMGroup(dm.dm);
    state.setScanAllowed(true);
    setFlagMessageModal(false);
  };

  const addParentControl = async () => {
    scanSeccess(`КМ ${valueDM.dm} добавлен в агрегат`);
    state_aggregation.addDMGroup(
      { dm: valueDM.dm, check: true, new: true },
      valueDM.tail,
    );
    await updateParent(valueDM.dm, agrCode);
    state.setScanAllowed(true);
    setFlagMessageModal(false);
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

  const noModalFunc = async () => {
    state.setScanAllowed(true);
    setFlagMessageModal(false);
  };

  const moda6080Ok = async () => {
    try {
      console.log('moda6080Ok', valueDM);
      addOk(valueDM);
      // scanSeccess(`КМ ${valueDM.dm} добавлен в агрегат`);
      // state_aggregation.addDMGroup({ dm: valueDM.dm, check: true, new: true });
      // state.setScanAllowed(true);
      state.setParameters('modal_60_80', false);
    } catch (e) {
      console.error('moda6080Ok');
    }
  };

  const ModalCheck = () => {
    return (
      <View style={PublicCss.styles.modalContainerTop}>
        <MyText style={styles.infoText}>{messageModal}</MyText>
        <View style={PublicCss.styles.btnContainer}>
          <Button
            color={tasksGreen}
            title={removeFlagModal ? '      Изъять      ' : '   Добавить   '}
            onPress={
              removeFlagModal
                ? () => removeParentControl(valueDM, null)
                : addParentControl
            }
          />
          <Button title="          Нет          " onPress={noModalFunc} />
        </View>
      </View>
    );
  };

  return (
    <View style={PublicCss.styles.containerAgregation}>
      {state.modal_60_80 ? (
        <Modal6080on
          ok={moda6080Ok}
          cancel={() => state.setParameters('modal_60_80', false)}
        />
      ) : (
        <></>
      )}
      <Button title="   Выйти   " onPress={closedFinishedModal} />
      {flagMessageModal ? <ModalCheck /> : <></>}
      <Text style={{ color: !async_state.black_theme ? 'black' : 'white' }}>
        Агрегация {state_aggregation.aggregationCollection.aggr_gtin}. Задание
        {state_aggregation.aggregationCollection.task}
      </Text>

      {async_state.scan_camera && !state_aggregation.modal_printer_flag ? (
        <>
          {state.loadingPage ? (
            <QRScan scanFunc={checkDM}>
              <AgregateInfo />
            </QRScan>
          ) : (
            <></>
          )}
        </>
      ) : (
        <View style={{ height: '85%' }}>
          {!state_aggregation.modal_printer_flag ? (
            <BroadcastReceiverScaner scanFunc={checkDM} />
          ) : (
            <></>
          )}
          <AgregateInfo />
        </View>
      )}
    </View>
  );
});

const styles = StyleSheet.create({
  agregateText: {
    padding: 5,
    borderRadius: 4,
  },
});
