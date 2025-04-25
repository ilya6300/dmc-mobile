import {View, Text, Button, StyleSheet} from 'react-native';
import React, {useLayoutEffect, useState} from 'react';
import {
  hideNavigationBar,
  showNavigationBar,
} from 'react-native-navigation-bar-color';
import state_aggregation from '../service/state/state_aggregation';
import PublicCss from '../../style/PublicCss';
import audio_state from '../service/state/audio_state';
import {error, tasksGreen} from '../../style/var_style';
import {MyText} from '../UI/MyText';
import {BackHandlerComponent} from '../UI/BackHandlerComponent';
import {ListChecAgrDm} from './ListChecAgrDm';
import {observer} from 'mobx-react-lite';
import state from '../service/state/state';
import QRScan from '../scanning/QRScan';
import async_state from '../service/state/async_state';
import {BroadcastReceiverScaner} from '../scanning/BroadcastReceiverScaner';
import {ProgressBarSeccess} from '../UI/ProgressBarSeccess';
import checkDm from './check.dm';
import apiRequest from '../service/api/api.request';
import Modal6080on from '../UI/Modal6080on';

export const AgregationSpeed = observer(
  ({setHeaderVisible, setAgregationSpeed, agrCode}) => {
    const [dubleAgregate, setDubleAgregate] = useState(agrCode);
    const [duble, setDuble] = useState('');
    const [valueDM, setValueDM] = useState('');
    const [clsMsg, setClsMsg] = useState('');
    const [message, setMessage] = useState('');
    const [messageModal, setMessageModal] = useState('');
    const [flagMessageModal, setFlagMessageModal] = useState(false);
    const [removeFlagModal, setRemoveFlagModal] = useState(false);

    useLayoutEffect(() => {
      hideNavigationBar();
      setHeaderVisible(false);
    }, []);

    const AgregateInfo = observer(() => {
      return (
        <View style={styles.containerAgregateInfo}>
          <BackHandlerComponent />
          <MyText style={{color: clsMsg}}>{message}</MyText>
          <ListChecAgrDm height={state.hDisplay * 0.65} />
        </View>
      );
    });

    const calcMinusUnit = () => {
      const unitCollection =
        state_aggregation.aggregationCollection.group.filter(
          dm => dm.check && !dm.new,
        );
      return unitCollection.length;
    };

    const closedFinishedModal = () => {
      state_aggregation.resetCountAggr();
      setHeaderVisible(true);
      setAgregationSpeed(false);
      showNavigationBar();
    };

    const updateParent = async (dm_id, value) => {
      if (state_aggregation.aggregationCollection.level === 0) {
        apiRequest.patchDM(dm_id, {aggregate: value});
      } else {
        apiRequest.upDateAggregationID(dm_id, {parent_id: value});
      }
    };

    const responsHandler = async (res, dm_id) => {
      setFlagMessageModal(false);
      if (!res.isError) {
        return true;
      } else {
        state.setScanAllowed(true);
        console.log('state.setScanAllowed 3');
        return scanError(`${res.error}`);
      }
    };
    const checkNewDM = async dm_id => {
      const res = await checkDm.checkAggregation(dm_id);
      return await responsHandler(res, dm_id);
    };

    const checkDM = async dm_id => {
      if (!state.scan_allowed) return;
      console.log('======= state.scan_allowed ======', state.scan_allowed);
      if (dm_id === dubleAgregate) {
        return state.setScanAllowed(true);
      }
      if (state_aggregation.aggregationCollection.aggr_gtin === dm_id) {
        return state.setScanAllowed(true);
      }
      setValueDM(dm_id);
      setDuble(dm_id); // <=== Было в  if (dmID) {
      const dmID = state_aggregation.aggregationCollection.group.find(
        dm => dm.dm === dm_id,
      );

      // КМ есть в списке агрегата
      if (dmID) {
        setRemoveFlagModal(true);
        // Изъять

        if (async_state.check_modal_speed_aggr) {
          setMessageModal(
            `Вы уверены, что хотите изъять код ${dm_id} из агрегата`,
          );
          state.setScanAllowed(false);
          setFlagMessageModal(true);
        } else {
          console.log('checkDM 111');
          await updateParent(dm_id, null);
          state_aggregation.removeDMGroup(dm_id);
          state.setScanAllowed(true);
        }
      } else {
        setRemoveFlagModal(false);
        if (
          state_aggregation.aggregationCollection.group.length -
            calcMinusUnit() >=
          state_aggregation.aggregationCollection.size
        ) {
          console.log('checkDM 222 localScanAllowed', state.scan_allowed);
          state.setScanAllowed(true);
          return scanError('Текущий агрегат полон, добавить невозможно');
        }

        console.log(' localScanAllowed localScanAllowed');
        const check = await checkNewDM(dm_id);
        if (check) {
          if (async_state.check_modal_speed_aggr) {
            setMessageModal(
              `Вы уверены, что хотите добавить код ${dm_id} в текущий агрегата`,
            );
            setTimeout(() => {
              state.setScanAllowed(false);
            }, 150);
            setFlagMessageModal(true);
          } else {
            scanSeccess(`КМ ${dm_id} добавлен в агрегат`);
            await updateParent(dm_id, agrCode);
            state_aggregation.addDMGroup({dm: dm_id, check: true, new: true});
            console.log('checkDM 333');
            state.setScanAllowed(true);
          }
        }

        // state.setScanAllowed(true);
      }
    };

    const removeParentControl = async value => {
      await updateParent(valueDM, value);
      state_aggregation.removeDMGroup(valueDM);
      state.setScanAllowed(true);
      setFlagMessageModal(false);
    };

    const addParentControl = async value => {
      scanSeccess(`КМ ${valueDM} добавлен в агрегат`);
      state_aggregation.addDMGroup({dm: valueDM, check: true, new: true});
      await updateParent(valueDM, agrCode);
      console.log('state.setScanAllowed 1');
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
      scanSeccess(`КМ ${valueDM} добавлен в агрегат`);
      state_aggregation.addDMGroup({dm: valueDM, check: true, new: true});
      state.setScanAllowed(true);
      state.setParameters('modal_60_80', false);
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
                  ? () => removeParentControl(null)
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
        <Text style={{color: !async_state.black_theme ? 'black' : 'white'}}>
          Агрегация {state_aggregation.aggregationCollection.aggr_gtin}. Задание
          {state_aggregation.aggregationCollection.task}
        </Text>
        <ProgressBarSeccess>
          <MyText style={styles.agregateText}>
            Собрано{' '}
            {!async_state.mode_scan_unit
              ? state_aggregation.aggregation_counter
              : state_aggregation.aggregationCollection.group.length -
                calcMinusUnit()}{' '}
            / из {state_aggregation.aggregationCollection.size}
          </MyText>
        </ProgressBarSeccess>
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
          <View style={{height: '85%'}}>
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
  },
);

const styles = StyleSheet.create({
  agregateText: {
    padding: 5,
    borderRadius: 4,
  },
});
