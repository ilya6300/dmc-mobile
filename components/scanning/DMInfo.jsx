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
import state_structure_dm from '../service/state/state_structure_dm';
import { error, mastBlue, tasksGreen } from '../../style/var_style';
import { ResultAggregate } from './ResultAggregate';
import state_aggregation from '../service/state/state_aggregation';
import auto_test_state from '../service/state/auto_test_state';
import { observer } from 'mobx-react-lite';
import PublicCss from '../../style/PublicCss';

const finalizeStructureAndCrpt = async (dm_id, context) => {
  if (!async_state.check_structure_dm || !dm_id?.all_dm) return;

  const scanDm = dm_id.all_dm;
  const identifyResult = state_structure_dm.identifyCode(scanDm, {
    dbKind: context.dbKind,
    task: context.task,
    fnc1: dm_id.fnc1,
  });

  let crpt = {
    eligible: identifyResult.crptEligible,
    loading: identifyResult.crptEligible,
    status: '',
    error: null,
  };

  state.setParametersStructureDM({
    dm: scanDm,
    flag: true,
    identifyResult,
    crpt,
  });

  if (!identifyResult.crptEligible) return;

  try {
    const status = await apiRequest.crptStatus(dm_id.dm);
    if (state.structureDm.dm !== scanDm) return;
    crpt = {
      eligible: true,
      loading: false,
      status: status || '',
      error: null,
    };
  } catch (e) {
    console.error(e);
    if (state.structureDm.dm !== scanDm) return;
    crpt = {
      eligible: true,
      loading: false,
      status: '',
      error: 'Не удалось получить статус из ЦРПТ',
    };
  }

  state.setParametersStructureDM({
    dm: scanDm,
    flag: true,
    identifyResult,
    crpt,
  });
};

const DMInfo = observer(() => {
  const [modalInfo, setModalInfo] = useState(false);
  const [message, setMessgae] = useState('');
  const [clsBarcodeColor, setClsBarcodeColor] = useState(tasksGreen);

  const [result, setResult] = useState();
  const [dmFlag, setDMFlag] = useState(false);
  const [aggregateFlag, setAggregateFlag] = useState(false);

  useEffect(() => {
    if (auto_test_state.auto_test) {
      auto_test_state.autoTesting(requestDm);
    }
  }, []);

  const requestDm = async dm_id => {
    const classifyContext = { dbKind: 'missing', task: null };

    try {
      setDMFlag(false);
      setAggregateFlag(false);
      if (!state.scan_allowed) return;
      setMessgae(dm_id.dm);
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
        weight: 0,
      };
      if (state.server_status !== 200) {
        return state.setParameters('scan_allowed', true);
      }

      setModalInfo(false);
      if (JSON.stringify(dm) !== '{}' && dm !== undefined) {
        classifyContext.dbKind = 'unit';
        let taskObj = null;
        try {
          barcode.code = dm.dm;
          barcode.gtin = dm.gtin;
          barcode.weight = dm.weight;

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
          barcode.unit = production.measure_unit;
          if (dm.taskid !== null) {
            barcode.task = dm.taskid;
            const task = await apiRequest.getTask(dm.taskid);
            taskObj = task;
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
          classifyContext.task = taskObj;
        } catch (e) {
          console.error(e);
        } finally {
          setDMFlag(true);
          setResult(barcode);
          setModalInfo(true);
          state.setParameters('scan_allowed', true);
          await finalizeStructureAndCrpt(dm_id, classifyContext);
        }
      } else {
        try {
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
            classifyContext.dbKind = 'aggregate';
            classifyContext.task = state_aggregation.tasks;
            barcode.code = aggregatInfo.unit_id;
            barcode.weight = aggregatInfo.weight;
            barcode.unit = state_aggregation.all_product.measure_unit;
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
            setModalInfo(true);
          } else {
            state.setParameters('scan_allowed', true);
          }
        } catch (e) {
          console.error(e);
          state.setParameters('scan_allowed', true);
        } finally {
          await finalizeStructureAndCrpt(dm_id, classifyContext);
        }
      }
    } catch (e) {
      console.log('Ошибка при поиске кода', e);
      state.setParameters('scan_allowed', true);
    }
  };
  if (!modalInfo) {
    return (
      <View style={PublicCss.styles.containerAgregation}>
        {async_state.scan_camera ? (
          <QRScan scanFunc={requestDm} color={clsBarcodeColor}>
            <Text style={styles.scanInfo}>
              Отсканируйте код маркировки для получения информации по нему
            </Text>
            <View style={styles.messageContainer}>
              <Text style={styles.messageContainerText}>{message}</Text>
            </View>
          </QRScan>
        ) : (
          <View>
            <BroadcastReceiverScaner scanFunc={requestDm} />
            <GrayInfo text="Отсканируйте код маркировки для получения информации по нему" />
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

export { finalizeStructureAndCrpt };
export default DMInfo;
