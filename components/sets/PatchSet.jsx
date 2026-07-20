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
import { ModeAggregatePrinter } from '../agregation/ModeAggregatePrinter';
import { BtnStyle } from '../UI/buttons/BtnStyle';
import { BackHandlerComponent } from '../UI/BackHandlerComponent';
import ModalUI_noAbs_v1 from '../UI/modal/ModalUI_noAbs_v1';
import { req } from '../service/api/api.config';

const PatchSet = observer(({ setPatchSet }) => {
  const [message, setMessage] = useState('');
  const [clsMsg, setClsMsg] = useState('');
  const [queryReassemble, setQueryReassemble] = useState(false);

  useLayoutEffect(() => {
    state_aggregation.setParameters('reprint', false);
    state.setStatusBar(false);
  }, []);

  const exitSet = () => {
    state.setStatusBar(true);
    setPatchSet(false);
  };

  const checkDMForPatch = async dm_id => {
    if (state_aggregation.modal_printer_flag) return;
    if (!state.scan_allowed) return;
    try {
      const resDM = await apiRequest.dmInfo(dm_id.dm);
      if (!resDM || JSON.stringify(resDM) === '{}') {
        setMessage(`Код не найден в базе данных`);
        setClsMsg(error);
        audio_state.soundError();
        return;
      }
      console.log('!checkDMForPatch 1');
      const checkGTIN = state_sets.setCollection.set.find(
        g => g.gtin === resDM.gtin,
      );

      if (resDM.aggregate === null || resDM.aggregate === '') {
        if (!checkGTIN) {
          setMessage(`Gtin не соответствует набору`);
          setClsMsg(error);
          audio_state.soundError();
          return;
        }
        console.log('!checkDMForPatch 2');
        const isAlreadyAdded = checkGTIN.data.find(d => d?.dm === dm_id.dm);
        if (isAlreadyAdded) {
          console.log('!checkDMForPatch 3');
          setMessage(`КМ ${dm_id.dm} уже добавлена в набор`);
          setClsMsg(error);
          audio_state.soundError();
          return;
        }
        console.log('!checkDMForPatch 4');
        if (checkGTIN.data.length >= checkGTIN.amount) {
          setMessage(`GTIN ${resDM.gtin} уже укомплектован`);
          setClsMsg(error);
          audio_state.soundError();
          return;
        }
        console.log('!checkDMForPatch 5');
        state_sets.addCountSet({ _dm: dm_id.dm, gtin: resDM.gtin });
      } else {
        console.log('!checkDMForPatch 6');
        console.log(
          '!state_aggregation.aggregationCollection.group 1',
          state_aggregation.aggregationCollection.group,
        );
        const dmInGroup = state_aggregation.aggregationCollection.group.find(
          dm => dm.dm === dm_id.dm,
        );
        if (dmInGroup) {
          console.log('!checkDMForPatch 7');
          dmInGroup.check = false;
          dmInGroup.new = false;
          state_sets.removeDM(dmInGroup.dm);
          setMessage(`КМ ${dm_id.dm} помечена на изъятие`);
          setClsMsg(error);
          audio_state.soundError();
        }
        console.log('!checkDMForPatch 8');
      }
    } catch (e) {
      console.error('checkDMForPatch', e);
    } finally {
      state.setParameters('scan_allowed', true);
    }
  };

  const isReassembleActive = () => {
    const setCollection = state_sets.setCollection.set;
    if (!setCollection || setCollection.length === 0) return false;
    return setCollection.every(item => item.data.length === item.amount);
  };

  const reassembleSet = () => {
    setQueryReassemble(true);
  };

  const removeCodes = async () => {
    try {
      const removeCodes = state_aggregation.aggregationCollection.group.filter(
        code => !code.check,
      );
      await apiRequest.patchDMGroup(
        removeCodes,
        state_sets.setCollection.task,
        { aggregate: null },
        'drop',
      );
      return true;
    } catch (e) {
      console.error(
        'Ошибка изъятия кода из набора в режиме "Изменение набора"',
        e,
      );
    }
  };

  const newCodes = async () => {
    try {
      const newCodes = state_aggregation.aggregationCollection.group
        .filter(code => code.new)
        .map(code => code.dm);
      console.log('!newCodes', newCodes);
      await req.post('build_aggregate/', {
        level: 0,
        parent: state_sets.setCollection.set_dm,
        content: newCodes,
      });
      return true;
    } catch (e) {
      console.error(
        'Ошибка добавления кода в набор в режиме "Изменение набора"',
        e,
      );
    }
  };

  const confirmReassemble = async () => {
    try {
      const resRemove = await removeCodes();
      const resNew = await newCodes();
      if (resRemove && resNew) {
        exitSet();
      } else {
        state.visibleMessageServer(false, 'Ошибка пересборки набора', 'error');
        console.error('Ошибка пересбора набора', e);
      }
    } catch (e) {
      state.visibleMessageServer(false, 'Ошибка пересборки набора', 'error');
      console.error('Ошибка пересбора набора', e);
    }
  };

  const cancelReassemble = () => {
    setQueryReassemble(false);
  };

  if (queryReassemble) {
    return (
      <ModalUI_noAbs_v1
        text="Вы уверены, что хотите пересобрать набор? Все коды будут изъяты."
        ok={confirmReassemble}
        cancel={cancelReassemble}
        textOk="Пересобрать"
        textCancel="Отмена"
      />
    );
  }

  return (
    <View style={[PublicCss.styles.containerAgregation]}>
      <BackHandlerComponent />
      <View style={PublicCss.styles.btnContainer_sb}>
        <BtnStyle
          title="Пересобрать"
          style={{ width: state.wDisplay * 0.4 }}
          onPress={reassembleSet}
          disabled={!isReassembleActive() || state.visibleSetting}
        />
        <BtnStyle
          title="Выход"
          style={{ width: state.wDisplay * 0.4 }}
          onPress={exitSet}
          disabled={state.visibleSetting}
        />
      </View>
      <ModeAggregatePrinter height={state.hDisplay * 0.41} />
      <MyText style={{ fontSize: 16 }}>
        Задание: {state_sets.setCollection.task}
      </MyText>

      {/* КОСЯК ИСПРАВЛЕН: Добавили фигурные скобки вокруг тернарного оператора */}
      {async_state.scan_camera ? (
        <View style={PublicCss.styles.listContainer}>
          <QRScan scanFunc={checkDMForPatch}>
            <SetsInfo message={message} clsMsg={clsMsg} />
          </QRScan>
        </View>
      ) : (
        <View style={PublicCss.styles.listContainer}>
          <BroadcastReceiverScaner scanFunc={checkDMForPatch} />
          <SetsInfo message={message} clsMsg={clsMsg} />
        </View>
      )}
    </View>
  );
});

export default PatchSet;
