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
import { BtnStyle } from '../UI/buttons/BtnStyle';
import state_status from '../service/state/state_status';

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
            funcOk={() => checkDMnextAdd(valueDM)}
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
            Собрано {state_aggregation.aggregationCollection.group.length} из{' '}
            {state_aggregation.aggregationCollection.size}
          </MyText>
        </ProgressBarSeccess>
        <MyText style={{ color: clsMsg }}>{message}</MyText>
        <ListChecAgrDm height={state.hDisplay * 0.55} />
      </View>
    );
  });

  const calcMinusUnit = () => {
    const unitCollection = state_aggregation.aggregationCollection.group.filter(
      dm => dm.check,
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
    let value = _value;
    if (value?.length === 20 || value?.length === 18) {
      const res = await apiRequest.getAggregationID(value);
      if (res) {
        value = res.unit_id;
      }
    }

    if (state_aggregation.aggregationCollection.level === 0) {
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

  const responsHandler = async () => {
    setFlagMessageModal(false);
    state.setScanAllowed(true);
  };
  const checkNewDM = async dm_id => {
    await checkDm.checkResultCodeAggregate(dm_id, true);
    if (!state_status.status_dm.error) {
      responsHandler(dm_id);
    } else {
      scanError(state_status.status_dm.message);
    }
  };

  const checkDM = async dm_id => {
    if (!state.scan_allowed) return;
    state.setScanAllowed(false);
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
        setFlagMessageModal(true);
      } else {
        removeParentControl(dm_id, null);
      }
    } else {
      setRemoveFlagModal(false);
      console.log(
        '! быстрое изменение',
        ' длина группы - ',
        state_aggregation.aggregationCollection.group.length,
        'calcMinusUnit - ',
        calcMinusUnit,
        'общий размер - ',
        state_aggregation.aggregationCollection.size,
        'итого - ',
        state_aggregation.aggregationCollection.group.length -
          calcMinusUnit() >=
          state_aggregation.aggregationCollection.size,
      );
      if (
        state_aggregation.aggregationCollection.group.length  >=
        state_aggregation.aggregationCollection.size
      ) {
        state.setScanAllowed(true);
        return scanError('Текущий агрегат полон, добавить невозможно');
      }

      await checkNewDM(dm_id.dm);

      if (state_status.status_dm.error) return state.setScanAllowed(true);
      if (async_state.check_modal_speed_aggr) {
        setMessageModal(
          `Вы уверены, что хотите добавить код ${dm_id.dm} в текущий агрегата`,
        );
        setFlagMessageModal(true);
      } else {
        addOk(dm_id);
      }
    }
  };

  const cancel6080 = () => {
    closedFinishedModal();
    state.setParameters('modal_60_80', false);
  };

  const removeParentControl = async (dm, value) => {
    try {
      await updateParent(dm.dm, value);
      state_aggregation.removeDMGroup(dm.dm);
      state.setScanAllowed(true);
      setFlagMessageModal(false);
      setRemoveFlagModal(false);
      scanSeccess(`Код ${dm.dm} изъят из агрегата`);
    } catch (e) {
      console.log(e);
    }
  };

  const addParentControl = async () => {
    scanSeccess(`Код ${valueDM.dm} добавлен в агрегат`);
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
    state.setScanAllowed(true);
  };

  const scanError = messages => {
    audio_state.soundError();
    setClsMsg(error);
    setMessage(messages);
    state.setScanAllowed(true);
  };

  const noModalFunc = async () => {
    state.setScanAllowed(true);
    setFlagMessageModal(false);

    setRemoveFlagModal(false);
  };

  const checkDMnextAdd = async dm_id => {
    const res = await checkDm.checkResultCodeAggregate(dm_id.dm);
    if (!state_status.status_dm.error) {
      if (state_aggregation.ignor_tasks && state_aggregation.save_ignor_tasks) {
        addOk(dm_id.dm, dm_id.tail, res);
      } else if (
        state_aggregation.ignor_tasks &&
        !state_aggregation.save_ignor_tasks
      ) {
        setModalTadkCkeckFlag(true);
      } else {
        addOk(dm_id.dm, dm_id.tail, res);
      }
    } else {
      scanError();
    }
  };

  const moda6080Ok = async () => {
    try {
      checkDMnextAdd(valueDM);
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
          <BtnStyle
            title={removeFlagModal ? 'Изъять' : 'Добавить'}
            color={tasksGreen}
            style={{ width: state.wDisplay * 0.4 }}
            onPress={
              removeFlagModal
                ? () => removeParentControl(valueDM, null)
                : addParentControl
            }
          />
          <BtnStyle
            title="Нет"
            style={{ width: state.wDisplay * 0.4 }}
            onPress={noModalFunc}
          />
        </View>
      </View>
    );
  };

  return (
    <View style={PublicCss.styles.containerAgregation}>
      {state.modal_60_80 && state_aggregation.status_scan_dm >= 60 ? (
        <Modal6080on ok={moda6080Ok} cancel={cancel6080} />
      ) : (
        <></>
      )}
      <BtnStyle
        title="Выйти"
        style={{ width: state.wDisplay * 0.4 }}
        onPress={closedFinishedModal}
      />
      {flagMessageModal || removeFlagModal ? <ModalCheck /> : <></>}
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
