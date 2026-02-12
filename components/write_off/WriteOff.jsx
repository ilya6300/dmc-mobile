import { View, Text, ScrollView } from 'react-native';
import React, { useLayoutEffect, useState } from 'react';
import PublicCss from '../../style/PublicCss';
import { GrayInfo } from '../UI/GrayInfo';
import async_state from '../service/state/async_state';
import QRScan from '../scanning/QRScan';
import { BroadcastReceiverScaner } from '../scanning/BroadcastReceiverScaner';
import state_write_off from '../service/state/state_write_off';
import apiRequest from '../service/api/api.request';
import state_status from '../service/state/state_status';
import { observer } from 'mobx-react-lite';
import { SelectBlock_v1 } from '../UI/selects/SelectBlock_v1';
import { ComponentInfoWriteOff } from './ComponentInfoWriteOff';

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
      let type = ''; // a- aggregate, d - dm

      let code = await apiRequest.dmInfo(_code.dm); // Проверка на штучный КМ

      if (!code || JSON.stringify(code.dm) === '{}') {
        // Если в БД не найден код как штучный КМ
        code = await apiRequest.getAggregationID(_code.dm); // Ищем код агрегата
        if (!code || JSON.stringify(code.dm) === '{}') {
          // Если штучный код агрегета не найден
          return state_status.writeErrorCode(5, _code.dm);
        }
        type = 'a';
      } else {
        type = 'd';
      }
      // Статус отбракова
      if (code.status === 50) return state_status.writeErrorCode(7, _code.dm);
      // Возвращаем тип
      if (type === 'd') return code.dm;
      if (type === 'a') return code.unit_id;
    } catch (e) {
      console.error('Ошибка сканирования', e);
    }
  };

  return (
    <ScrollView style={PublicCss.styles.containerAgregation}>
      {async_state.scan_camera ? (
        <QRScan scanFunc={scanFunc}>
          <ComponentInfoWriteOff />
          {state_write_off.write_off.operationBody.products.length === 0 ? (
            <GrayInfo text="Отсканируйте коды марикровки, для списания" />
          ) : (
            <ListCode />
          )}
        </QRScan>
      ) : (
        <>
          <ComponentInfoWriteOff />
          <BroadcastReceiverScaner scanFunc={scanFunc} />
          {state_write_off.write_off.operationBody.products.length === 0 ? (
            <GrayInfo text="Отсканируйте коды марикровки, для списания" />
          ) : (
            <ListCode />
          )}
        </>
      )}
    </ScrollView>
  );
});
