import { StyleSheet, Text, View } from 'react-native';
import React, { useEffect, useState } from 'react';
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
import auto_test_state from '../service/state/auto_test_state';
import { observer } from 'mobx-react-lite';
import PublicCss from '../../style/PublicCss';

const DMInfo = observer(() => {
  const [modalInfo, setModalInfo] = useState(false);
  const [message, setMessgae] = useState('');
  const [clsBarcodeColor, setClsBarcodeColor] = useState(tasksGreen);

  const [result, setResult] = useState();
  const [dmFlag, setDMFlag] = useState(false);
  const [aggregateFlag, setAggregateFlag] = useState(false);

  useEffect(() => {
    // console.log('!!!', PublicCss.styles);
    if (auto_test_state.auto_test) {
      auto_test_state.autoTesting(requestDm);
    }
  }, []);

  // useEffect(() => {
  //   dmFlag(dmFlag);
  // }, [dmFlag]);

  const requestDm = async dm_id => {
    setDMFlag(false);
    if (!state.scan_allowed) return;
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
      return state.setParameters('scan_allowed', true);
    }
    setModalInfo(false);
    if (JSON.stringify(dm) !== '{}' && dm !== undefined) {
      try {
        if (async_state.check_structure_dm) {
          state.setParametersStructureDM(dm_id.all_dm, true);
        }
        barcode.code = dm.dm;
        barcode.gtin = dm.gtin;
        barcode.dateSer = dm.scandate;
        const _dm_status = state_status.status_dm.find(
          s => dm.status === s.status,
        );
        barcode.status = _dm_status.info;
        barcode.emission_date = dm.emission_date;
        const production = await apiRequest.getGtin(dm.gtin);
        barcode.production = production.name;
        if (dm.taskid !== null) {
          barcode.task = dm.taskid;
          const task = await apiRequest.getTask(dm.taskid);
          barcode.dateProduction = task.mandate;
          barcode.date_task = task.taskdate;
          const _dm_status_task = state_status.status_task.find(
            s => task.status === s.status,
          );
          barcode.status_task = _dm_status_task.info;
          if (dm.status >= 30 && dm.status !== 50) {
            barcode.status_dm_color = tasksGreen;
          } else if (dm.status === 50 || dm.status === 70 || dm.status === 75) {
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
      }
    } else {
      state.setParametersStructureDM('', false);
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
        const aggregatInfo = await apiRequest.getAggregationID(dm_id.dm);
        const aggregate = await state_aggregation.createListAgrehate(
          dm_id.dm,
          true,
        );
        console.log('aggregateaggregateaggregate', aggregate);
        if (!aggregatInfo) {
          state.setParameters('scan_allowed', true);
          console.warn(`КМ "${dm_id.dm}" - отсутствует в базе!`);
          return state.visibleMessageServer(
            true,
            `КМ "${dm_id.dm}" - отсутствует в базе!`,
          );
        }
        if (aggregate !== null && aggregate) {
          barcode.code = dm_id.dm;
          const _dm_status_task = state_status.status_dm.find(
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
          // const task = await apiRequest.getTask(aggregatInfo.taskid);
          // if (task) {
          //   barcode.dateProduction = task.mandate;
          //   barcode.date_task = task.taskdate;
          //   const product = await apiRequest.getGtin(task.product.gtin);
          //   if (product) {
          //     barcode.production = product.name;
          //   }
          // }
          barcode.status_dm = _dm_status_task.info;
          barcode.aggregate = aggregatInfo.parent_id;
          setResult(barcode);
          setAggregateFlag(true);
          state.setParameters('scan_allowed', true);
          return setModalInfo(true);
        } else {
          setMessgae(dm_id.dm);
          const gs = //;
          const datamatrix = gs.test(dm_id.dm);
          state.setParameters('scan_allowed', true);
          if (!datamatrix) {
            return;
          }
          return state.visibleMessageServer(
            true,
            `КМ "${dm_id.dm}" - отсутствует в базе!`,
          );
        }
      } catch (e) {
        console.error(e);
      }
    }
  };
  if (!modalInfo) {
    return (
      <View style={styles.ContainerInfo}>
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
