import { StyleSheet, Text, View } from 'react-native';
import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { ResultComponent } from './ResultComponent';
import apiRequest from '../service/api/api.request';
import async_state from '../service/state/async_state';
import QRScan from './QRScan';
import { GrayInfo } from '../UI/GrayInfo';
import { BroadcastReceiverScaner } from './BroadcastReceiverScaner';
import state_status from '../service/state/state_status';
import state from '../service/state/state';
import { error, mastBlue, tasksGreen } from '../../style/var_style';
import { ResultAggregate } from './ResultAggregate';
import state_aggregation from '../service/state/state_aggregation';
import autoTestStore from '../service/autoTest/store/autoTestStore';
import { SCAN_HANDLER_DM_INFO } from '../service/autoTest/utils/constants';
import { observer } from 'mobx-react-lite';
import PublicCss from '../../style/PublicCss';

const DMInfo = observer(() => {
  const [modalInfo, setModalInfo] = useState(false);
  const [message, setMessgae] = useState('');
  const [clsBarcodeColor, setClsBarcodeColor] = useState(tasksGreen);

  const [result, setResult] = useState();
  const [dmFlag, setDMFlag] = useState(false);
  const [aggregateFlag, setAggregateFlag] = useState(false);

  const requestDm = async dm_id => {
    try {
      setDMFlag(false);
      if (!dm_id?.dm) {
        if (__DEV__) {
          autoTestStore.notifyScanError(new Error('Пустой код для dmInfo'));
        }
        return;
      }
      if (!state.scan_allowed) {
        if (__DEV__) {
          autoTestStore.notifyScanError(new Error('scan_allowed = false'));
        }
        return;
      }
      state.setParameters('scan_allowed', false);

      let dm = null;
      dm = await apiRequest.dmInfo(dm_id.dm);
      const barcode = {
        type: '',
        code: '',
        gtin: '',
        production: '',
        status: '',
        dateProduction: '',
        dateSer: '',
        emission_date: '',
        task: '',
        date_task: '',
        status_task: '',
        aggregate: '',
        status_dm: '',
        crpt_status: undefined,
      };
      if (state.server_status !== 200) {
        state.setParameters('scan_allowed', true);
        if (__DEV__) {
          autoTestStore.notifyScanError(new Error('server_status !== 200'));
        }
        return;
      }

      setModalInfo(false);
      if (JSON.stringify(dm) !== '{}' && dm !== undefined) {
        try {
          barcode.code = dm.dm;
          barcode.gtin = dm.gtin;
          barcode.dateSer =
            dm.scandate !== '' && dm.scandate !== null && dm.scandate
              ? new Date(dm.scandate).toLocaleDateString()
              : '';
          const _dm_status = state_status.status_dm_info.find(
            s => dm.status === s.status,
          );
          barcode.status = _dm_status.info;
          barcode.emission_date =
            dm.emission_date !== '' &&
            dm.emission_date !== null &&
            dm.emission_date
              ? new Date(dm.emission_date).toLocaleDateString()
              : '';
          const production = await apiRequest.getGtin(dm.gtin);
          barcode.production = production.name;
          if (dm.taskid !== null) {
            barcode.task = dm.taskid;
            const task = await apiRequest.getTask(dm.taskid);
            barcode.dateProduction =
              task.mandate !== '' && task.mandate !== null && task.mandate
                ? new Date(task.mandate).toLocaleDateString()
                : '';

            barcode.date_task =
              task.taskdate !== '' && task.taskdate !== null && task.taskdate
                ? new Date(task.taskdate).toLocaleDateString()
                : '';
            const _dm_status_task = state_status.status_task.find(
              s => task.status === s.status,
            );
            barcode.status_task = _dm_status_task.info;
            if (dm.status >= 30 && dm.status !== 50) {
              barcode.status_dm_color = tasksGreen;
            } else if (
              dm.status === 50 ||
              dm.status === 70 ||
              dm.status === 75
            ) {
              barcode.status_dm_color = error;
            } else {
              barcode.status_dm_color = '';
            }
          } else {
            barcode.task = 'КМ не привязан к заданию';
          }
          if (dm.aggregate !== null) {
            barcode.aggregate = dm.aggregate;
          } else {
            barcode.aggregate = 'Не в агрегате';
          }
        } catch (e) {
          console.error(e);
        } finally {
          setMessgae(dm_id.dm);
          setDMFlag(true);
          setResult(barcode);
          setModalInfo(true);
          state.setParameters('scan_allowed', true);
          if (__DEV__) {
            autoTestStore.setLastScanResult(barcode);
          }
        }
      } else {
        try {
          const barcode = {
            type: '',
            code: '',
            gtin: '',
            production: '',
            status: '',
            dateProduction: '',
            dateSer: '',
            emission_date: '',
            task: '',
            date_task: '',
            status_task: '',
            aggregate: '',
            status_dm: '',
            crpt_status: undefined,
          };
          state_aggregation.setParameters('type_aggretion', 'dm_info');
          const aggregatInfo = await apiRequest.getAggregationID(dm_id.dm);
          const aggregate = await state_aggregation.createListAgrehate(
            dm_id.dm,
            true,
          );
          if (!aggregatInfo) {
            state.setParameters('scan_allowed', true);
            console.warn(`КМ "${dm_id.dm}" - отсутствует в базе!`);

            state.visibleMessageServer(
              true,
              `КМ "${dm_id.dm}" - отсутствует в базе!`,
            );
          }
          if (aggregate !== null && aggregate) {
            barcode.code = aggregatInfo.unit_id;
            const _dm_status_task = state_status.status_dm_info.find(
              s => aggregatInfo.status === s.status,
            );
            if (aggregatInfo.status >= 30 && aggregatInfo.status !== 50) {
              barcode.status_dm_color = tasksGreen;
            } else if (
              aggregatInfo.status === 50 ||
              aggregatInfo.status === 70 ||
              aggregatInfo.status === 75
            ) {
              barcode.status_dm_color = error;
            } else {
              barcode.status_dm_color = '';
            }
            barcode.status_dm = _dm_status_task.info;
            barcode.aggregate = aggregatInfo.parent_id;
            setResult(barcode);
            setAggregateFlag(true);
            state.setParameters('scan_allowed', true);
            state.setParametersStructureDM(null, false);
            return setModalInfo(true);
          } else {
            setMessgae(dm_id.dm);
            // const gs = //;
            state.setParameters('scan_allowed', true);
          }
        } catch (e) {
          console.error(e);
        }
      }
      // Инициализация валидации структуры ДО запроса к БД
      if (async_state.check_structure_dm) {
        state.setParametersStructureDM(dm_id.all_dm, true);
      }
    } catch (e) {
      console.log('Ошибка при поиске кода', e);
      if (__DEV__) {
        autoTestStore.notifyScanError(e);
      }
    }
  };

  const requestDmRef = useRef(requestDm);
  requestDmRef.current = requestDm;

  useLayoutEffect(() => {
    if (!__DEV__) {
      return undefined;
    }
    const scanHandler = dm_id => requestDmRef.current(dm_id);
    autoTestStore.registerScanHandler(scanHandler, SCAN_HANDLER_DM_INFO);
    autoTestStore.setDmInfoControls({
      closeResult: () => {
        setModalInfo(false);
        setDMFlag(false);
        setAggregateFlag(false);
      },
    });
    return () => {
      autoTestStore.unregisterScanHandler();
      autoTestStore.setDmInfoControls(null);
    };
  }, []);

  if (!modalInfo) {
    return (
      <View style={PublicCss.styles.containerAgregation}>
        {async_state.scan_camera ? (
          <QRScan scanFunc={requestDm} color={clsBarcodeColor}>
            <Text style={styles.scanInfo}>
              Отсканируйте, код маркировки для получения информации по нему
            </Text>
            <View style={styles.messageContainer}>
              <Text style={styles.messageContainerText}>{message}</Text>
            </View>
          </QRScan>
        ) : (
          <View>
            <BroadcastReceiverScaner scanFunc={requestDm} />
            <GrayInfo text="Отсканируйте, код маркировки для получения информации по нему" />
            <View style={styles.messageContainer}>
              <Text style={styles.messageContainerText}>{message}</Text>
            </View>
          </View>
        )}
      </View>
    );
  } else {
    return (
      <View style={styles.ContainerInfo}>
        {modalInfo && dmFlag ? (
          <ResultComponent
            result={result}
            setModalInfo={setModalInfo}
            setDMFlag={setDMFlag}
          />
        ) : modalInfo && aggregateFlag ? (
          <ResultAggregate
            result={result}
            setModalInfo={setModalInfo}
            setAggregateFlag={setAggregateFlag}
          />
        ) : (
          <></>
        )}
        <BroadcastReceiverScaner scanFunc={requestDm} />
      </View>
    );
  }
});

const styles = StyleSheet.create({
  ContainerInfo: {
    flex: 1,
    width: '100%',
    alignItems: 'center',
    justifyContent: 'center',
  },
  messageContainer: {
    width: '100%',
    paddingTop: 25,
  },
  messageContainerText: {
    fontSize: 20,
    color: mastBlue,
    textAlign: 'center',
  },
  scanInfo: {
    zIndex: 1,
    color: 'white',
    backgroundColor: async_state.scan_camera ? '#00000030' : 'none',
    padding: 5,
    borderRadius: 8,
    fontSize: 22,
    marginTop: 25,
  },
});

export default DMInfo;
