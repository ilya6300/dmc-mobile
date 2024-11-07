import {StyleSheet, Text, View} from 'react-native';
import React, {useState} from 'react';
import {ResultComponent} from './ResultComponent';
import apiRequest from '../service/api/api.request';
import async_state from '../service/state/async_state';
import QRScan from './QRScan';
import {GrayInfo} from '../UI/GrayInfo';
import {BroadcastReceiverScaner} from './BroadcastReceiverScaner';
import state_status from '../service/state/state_status';
import state from '../service/state/state';
import {tasksGreen} from '../../style/var_style';
import {ResultAggregate} from './ResultAggregate';
import state_aggregation from '../service/state/state_aggregation';

const DMInfo = () => {
  const [modalInfo, setModalInfo] = useState(false);
  const [message, setMessgae] = useState('');
  const [clsBarcodeColor, setClsBarcodeColor] = useState(tasksGreen);

  const [result, setResult] = useState();
  const [dmFlag, setDMFlag] = useState(false);
  const [aggregateFlag, setAggregateFlag] = useState(false);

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
  };

  const requestDm = async dm_id => {
    const dm = await apiRequest.dmInfo(dm_id);
    if (state.server_status !== 200) {
      return;
    }
    if (dm !== null && JSON.stringify(dm) !== '{}') {
      try {
        console.log('----------------', dm);
        barcode.code = dm.dm;
        barcode.gtin = dm.gtin;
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
          barcode.date_task = task.date;
          const _dm_status_task = state_status.status_task.find(
            s => task.status === s.status,
          );
          barcode.status_task = _dm_status_task.info;
        } else {
          barcode.task = 'КМ не привязана к заданию';
        }
        if (dm.aggregate !== null) {
          barcode.aggregate = dm.aggregate;
        } else {
          barcode.aggregate = 'Не в агрегате';
        }
      } catch (e) {
        console.log(e);
      } finally {
        console.log('Результат: ', barcode);
        setMessgae(dm_id);
        setDMFlag(true);
        setResult(barcode);
        setModalInfo(true);
      }
    } else {
      try {
        const aggregate = await state_aggregation.createListAgrehate(dm_id);
        const aggregatInfo = await apiRequest.getAggregationID(dm_id);
        console.log('aggregate----------------', aggregate, aggregatInfo);
        if (aggregate !== null) {
          barcode.code = dm_id;
          const _dm_status_task = state_status.status_dm.find(
            s => aggregatInfo.status === s.status,
          );
          console.log('11111111111111111', _dm_status_task);
          barcode.status_dm = _dm_status_task.info;
          setResult(barcode);
          setAggregateFlag(true);
          return setModalInfo(true);
        } else {
          setMessgae(dm_id);
          return state.visibleMessageServer(
            true,
            `КМ "${dm_id}" - отсутствует в базе!`,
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
              <Text>{message}</Text>
            </View>
          </QRScan>
        ) : (
          <View>
            <BroadcastReceiverScaner scanFunc={requestDm} />
            <GrayInfo text="Отсканируйте, код маркировки для получения информации по нему" />
            <View style={styles.messageContainer}>
              <Text>{message}</Text>
            </View>
          </View>
        )}
      </View>
    );
  } else {
    return (
      <>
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
      </>
    );
  }
};

const styles = StyleSheet.create({
  ContainerInfo: {
    flex: 1,
    width: '100%',
    alignItems: 'center',
    justifyContent: 'center',
  },
  messageContainer: {
    width: '100%',
    height: '20%',
  },
  scanInfo: {
    color: 'white',
    backgroundColor: async_state.scan_camera ? '#00000030' : 'none',
    padding: 5,
    borderRadius: 8,
    fontSize: 22,
    marginTop: 25,
  },
});

export default DMInfo;
