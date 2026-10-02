import { View, Text, ScrollView } from 'react-native';
import React, { useLayoutEffect } from 'react';
import PublicCss from '../../style/PublicCss';
import { GrayInfo } from '../UI/GrayInfo';
import async_state from '../service/state/async_state';
import QRScan from '../scanning/QRScan';
import { BroadcastReceiverScaner } from '../scanning/BroadcastReceiverScaner';
import state_write_off from '../service/state/state_write_off';
import apiRequest from '../service/api/api.request';
import state_status from '../service/state/state_status';
import { observer } from 'mobx-react-lite';
import { ComponentInfoWriteOff } from './ComponentInfoWriteOff';
import state from '../service/state/state';
import { BackHandlerComponent } from '../UI/BackHandlerComponent';
import state_scan_code from '../service/state/state_scan_code';
import state_structure_dm from '../service/state/state_structure_dm';
import { resolveUnknownWriteOffCode } from './writeOffResolveUnknownCode';

export const WriteOff = observer(() => {
  useLayoutEffect(() => {
    state_write_off.setParameters('group_write_off', []);
  }, []);

  const scanFunc = async _code => {
    const code = await checkTypeCode(_code);
    // если поймали ошибку при проверке
    if (state_status.status_dm.error) {
      return state_status.showMessageStatusCode();
    }
    if (code) {
      state_write_off.addGroupWriteOff(code);
    }
  };

  const ListCode = () => {
    return state_write_off.write_off.operationBody.products.map(code => (
      <Text style={PublicCss.styles.redRow} key={code}>
        {code}
      </Text>
    ));
  };

  const checkTypeCode = async _code => {
    try {
      const codeID = state_write_off.write_off.operationBody.products.find(
        c => c === _code.dm,
      );

      if (codeID) {
        return state_status.writeErrorCode(18, _code.dm);
      }

      let type = ''; // a- aggregate, d - dm

      let code = await apiRequest.dmInfo(_code.dm); // Проверка на штучный КМ
      if (!code || JSON.stringify(code) === '{}') {
        // Если в БД не найден код как штучный КМ
        code = await apiRequest.getAggregationID(_code.dm); // Ищем код агрегата
        if (!code || JSON.stringify(code) === '{}') {
          return resolveUnknownWriteOffCode(_code, {
            getGtin: apiRequest.getGtin,
            postDM: apiRequest.postDM,
            checkDmCode: state_scan_code.checkDmCode.bind(state_scan_code),
            identifyCode: state_structure_dm.identifyCode.bind(
              state_structure_dm,
            ),
            visibleMessageServer: state.visibleMessageServer.bind(state),
          });
        }
        type = 'a';
      } else {
        type = 'd';
      }
      // Статус отбракова
      if (code.status === 50) return state_status.writeErrorCode(7, _code.dm);
      const resTask = await apiRequest.getTask(code.taskid);
      if (resTask) {
        if (resTask.marking_system !== 'UT') {
          return state.visibleMessageServer(
            false,
            'Вы отсканировали код, не относящийся к системе Ютрейс или некорректно создано задание. В текущей версии реализовано списание только с кодами из системы Ютрейс',
          );
        }
      }
      // Возвращаем тип
      if (type === 'd') return code.dm;
      if (type === 'a') return code.unit_id;
    } catch (e) {
      console.error('Ошибка сканирования', e);
    }
  };

  return (
    <View style={PublicCss.styles.containerScrollView}>
      <BackHandlerComponent />
      <ScrollView>
        {async_state.scan_camera ? (
          <QRScan scanFunc={scanFunc}>
            <ComponentInfoWriteOff />
            {state_write_off.write_off.operationBody.products.length === 0 ? (
              <GrayInfo text="Отсканируйте коды маркировки, для списания" />
            ) : (
              <ListCode />
            )}
          </QRScan>
        ) : (
          <>
            <ComponentInfoWriteOff />
            <BroadcastReceiverScaner scanFunc={scanFunc} />
            {state_write_off.write_off.operationBody.products.length === 0 ? (
              <GrayInfo text="Отсканируйте коды маркировки, для списания" />
            ) : (
              <ListCode />
            )}
          </>
        )}
      </ScrollView>
    </View>
  );
});
