import { View, Text, StyleSheet, Button } from 'react-native';
import React, { useEffect, useRef, useState } from 'react';
import QRScan from '../scanning/QRScan';
import { BroadcastReceiverScaner } from '../scanning/BroadcastReceiverScaner';
import async_state from '../service/state/async_state';
import { GrayInfo } from '../UI/GrayInfo';
import apiRequest from '../service/api/api.request';
import { error, mastBlue, tasksGreen } from '../../style/var_style';
import { useDmInfoArrayCameraOverlay } from '../scanning/useDmInfoArrayCameraOverlay';
import { MyText } from '../UI/MyText';
import state_debug from '../service/state/state_debug';
import state from '../service/state/state';
import state_aggregation from '../service/state/state_aggregation';
import PublicCss from '../../style/PublicCss';
import { BtnStyle } from '../UI/buttons/BtnStyle';
import state_task from '../service/state/state_task';
import { observer } from 'mobx-react-lite';
import { RenderCount } from './RenderCount';
import { BackHandlerComponent } from '../UI/BackHandlerComponent';
import { resolveDefectCountTaskId } from './defectCountTask.utils';

export const DefectComponent = observer(() => {
  const [dmDefected, setDmDefected] = useState(false);
  const [aggrDefected, setAggrDefected] = useState(false);
  const [dmValue, setDmValue] = useState({
    dm: null,
    type: null,
    parent: null,
    parent_update: false,
  });
  const [aggregate, setAggregate] = useState(null);
  const [query, setQuery] = useState(false);
  const [dmFull, setDmFull] = useState(null);
  const [typeTask, setTypeTask] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const processingRef = useRef(false);
  const processedDmIdsRef = useRef(new Set());

  const resetDefectSession = () => {
    processingRef.current = false;
    processedDmIdsRef.current.clear();
  };

  useEffect(() => {
    return () => resetDefectSession();
  }, []);

  const cancelDefectFlow = () => {
    setDmDefected(false);
    setAggrDefected(false);
    setQuery(false);
    resetDefectSession();
  };

  const defectedDM = async () => {
    if (isSubmitting) {
      return;
    }
    if (dmValue.parent !== null && dmValue.parent !== '') {
      return state.visibleMessageServer(
        true,
        'Нельзя отбраковать код, который находится в агрегате! Предварительно  проведите изъятие через быстрое или обычное изменение агрегата',
      );
    }
    setIsSubmitting(true);
    try {
      const res = await apiRequest.patchDM(
        dmValue.dm,
        {
          status: 50,
          aggregate: null,
        },
        dmFull?.status >= 30 ? 'defects_v' : 'defects',
        dmFull?.taskid,
        dmFull,
      );
      if (res) {
        await state_task.createStructureCounts(dmFull.taskid);
        setDmDefected(false);
        resetDefectSession();
      }
    } catch (e) {
      state_debug.addRowDebugAction(`Ошибка отбраковки!`, `${e}`, error);
      console.error(e);
      resetDefectSession();
    } finally {
      setIsSubmitting(false);
    }
  };

  const defectedAggrNew = async discard_dm => {
    if (isSubmitting) {
      return;
    }
    if (dmValue.parent !== null && dmValue.parent !== '') {
      return state.visibleMessageServer(
        true,
        'Нельзя отбраковать код, который находится в агрегате! Предварительно проведите изъятие через быстрое или обычное изменение агрегата',
      );
    }
    if (/PREAGGR_/.test(dmValue.dm)) {
      return state.visibleMessageServer(true, 'Нельзя отбраковать преагрегат');
    }
    setIsSubmitting(true);
    try {
      const res = await apiRequest.deffectedAggregate(dmValue.dm, discard_dm);
      if (res) {
        const taskId = resolveDefectCountTaskId(
          aggregate,
          state_aggregation.aggregationCollection.task,
        );
        if (discard_dm) {
          const resCountDM = await apiRequest.checkCountDM(taskId);
          if (resCountDM) {
            console.log('resCountDM', resCountDM, res);
            await apiRequest.updateCountTask(
              taskId,
              {
                defects: resCountDM.defects + res.updated_dm,
                verified: resCountDM.verified - res.updated_dm,
              },
            );
          }
        }
        for (const [level, count] of Object.entries(res.updated_aggregates)) {
          const resCountAggr = await apiRequest.checkCountAggr(taskId, level);
          state_aggregation.updateItemAggregationCollection('level', level);
          if (resCountAggr) {
            await apiRequest.patchAggrCount(
              {
                verified: resCountAggr.verified - count,
                defects: resCountAggr.defects + count,
              },
              level,
            );
          }
        }
        await state_task.createStructureCounts(taskId);
        setAggrDefected(false);
        resetDefectSession();
      } else {
        state.visibleMessageServer(true, 'Ошибка отбраковки!');
        resetDefectSession();
      }
    } catch (e) {
      state_debug.addRowDebugAction(`Ошибка отбраковки!`, `${e}`, error);
      console.error(e);
      resetDefectSession();
    } finally {
      setIsSubmitting(false);
    }
  };

  // старая функция
  const defectedAggr = async () => {
    if (isSubmitting) {
      return;
    }
    setIsSubmitting(true);
    try {
      // проверяем сам код и отбраковываем его
      const thisAggr = await apiRequest.getAggregationID(dmValue.dm);
      state_aggregation.updateItemAggregationCollection(
        'level',
        thisAggr.level,
      );
      if (dmValue.parent !== null && dmValue.parent !== '') {
        return state.visibleMessageServer(
          true,
          'Нельзя отбраковать код, который находится в агрегате! Предварительно проведите изъятие через быстрое или обычное изменение агрегата',
        );
      }
      if (/PREAGGR_/.test(dmValue.dm)) {
        return state.visibleMessageServer(
          true,
          'Нельзя отбраковать преагрегат',
        );
      }
      const res = await apiRequest.upDateAggregationID(thisAggr.unit_id, {
        parent_id: null,
        status: 50,
      });
      if (res) {
        if (thisAggr) {
          const listDM = await apiRequest.getAllAggregates(thisAggr.unit_id);
          if (listDM) {
            for (const item of listDM) {
              await apiRequest.upDateAggregationID(
                item.unit_id,
                { parent_id: null },
                1,
              );
            }
          }
          await state_task.createStructureCounts(
            state_aggregation.aggregationCollection.task,
          );
          setAggrDefected(false);
          resetDefectSession();
        }
      } else {
        state.visibleMessageServer(
          true,
          'Ошибка отбраковки! Не удалось найти код',
        );
        resetDefectSession();
      }
    } catch (e) {
      state.visibleMessageServer(true, 'Ошибка отбраковки!', e);
      console.log(e);
      resetDefectSession();
    } finally {
      setIsSubmitting(false);
    }
  };

  const updateThisCode = () => {
    if (dmValue.type === 'dm') {
      setDmDefected(true);
    } else {
      setAggrDefected(true);
    }
    setQuery(false);
  };

  const updateParentCode = async () => {
    if (isSubmitting) {
      return;
    }
    setIsSubmitting(true);
    try {
      const res = await apiRequest.getAggregationID(dmValue.parent);

      const taskRes = await apiRequest.getTask(res.taskid);
      setTypeTask(taskRes.product.type);

      if (res) {
        state_aggregation.updateItemAggregationCollection('level', res.level);
        state_aggregation.updateItemAggregationCollection('task', res.taskid);
        setAggregate(res);
        setDmValue(prev => ({
          ...prev,
          dm: res.unit_id,
          parent: res.parent_id,
        }));
        setAggrDefected(true);
        setQuery(false);
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  const QueryThisOrParrent = () => {
    return (
      <View style={styles.infoContainer}>
        <MyText>
          Вы хотите отбраковать текущий код -{' '}
          <Text style={styles.textDMValue}>{dmValue.dm}</Text> или его агрегат{' '}
          <Text style={styles.textDMValue}>{dmValue.parent}</Text>?
        </MyText>

        <View style={styles.buttonContainerSerialization}>
          <BtnStyle
            title="Этот код"
            style={{ width: state.wDisplay * 0.4 }}
            onPress={updateThisCode}
            disabled={isSubmitting || dmFull?.status > 30}
          />
          <BtnStyle
            title="Его агрегат"
            style={{ width: state.wDisplay * 0.4 }}
            onPress={updateParentCode}
            disabled={isSubmitting}
          />
        </View>
        <BtnStyle
          title="Отмена"
          style={{ width: '100%' }}
          onPress={cancelDefectFlow}
          disabled={isSubmitting}
        />
      </View>
    );
  };

  const scanDefected = async dm_id => {
    if (processingRef.current) {
      return;
    }
    if (processedDmIdsRef.current.has(dm_id.dm)) {
      return;
    }

    processingRef.current = true;
    processedDmIdsRef.current.add(dm_id.dm);

    let enteredDialog = false;
    try {
      let res = await apiRequest.dmInfo(dm_id.dm);
      if (JSON.stringify(res) !== '{}' && res !== undefined) {
        if (res.status === 50) {
          state.visibleMessageServer(true, 'Уже отбракован');
          return;
        }

        setDmFull(res);

        setDmValue(prev => ({
          ...prev,
          dm: dm_id.dm,
          type: 'dm',
          parent: res.aggregate,
        }));
        if (res.aggregate === null) {
          setDmDefected(true);
        } else {
          setQuery(true);
        }
        enteredDialog = true;
      } else {
        const resAggr = await apiRequest.getAggregationID(dm_id.dm);
        if (resAggr) {
          if (resAggr.status === 50) {
            state.visibleMessageServer(true, 'Уже отбракован');
            return;
          }
          const taskRes = await apiRequest.getTask(resAggr.taskid);
          setTypeTask(taskRes.product.type);
          state_aggregation.updateItemAggregationCollection(
            'task',
            resAggr.taskid,
          );
          setDmValue(prev => ({
            ...prev,
            dm: resAggr.unit_id,
            type: 'aggr',
            parent: resAggr.parent_id,
          }));
          setAggregate(resAggr);
          if (resAggr.parent_id === null) {
            setAggrDefected(true);
          } else {
            setQuery(true);
          }
          enteredDialog = true;
        }
      }
    } catch (e) {
      state_debug.addRowDebugAction(`Ошибка отбраковки!`, `${e}`, error);
      console.error(e);
    } finally {
      if (!enteredDialog) {
        resetDefectSession();
      }
    }
  };

  const DefectedAggrComponent = () => {
    return (
      <View style={styles.infoContainer}>
        <MyText>Что вы хотите сделать с агрегатом?</MyText>
        <Text style={styles.textDMValue}>{dmValue.dm}</Text>
        {/* Если уровень 0 */}
        {aggregate.level === 0 ? (
          <>
            <MyText>
              Отбракововать этот код агрегата, но не отбраковывать вложения
            </MyText>
            <BtnStyle
              title="Отбр. только агрегат"
              color={error}
              disabled={isSubmitting}
              onPress={() => defectedAggrNew(false)}
            />
            {typeTask !== 'BUNDLE' && (
              <>
                <MyText>Отбракововать этот код агрегата и его вложения</MyText>
                <BtnStyle
                  title="Отбр. агрегат и вложения"
                  color={error}
                  disabled={isSubmitting}
                  onPress={() => defectedAggrNew(true)}
                />
              </>
            )}
          </>
        ) : (
          <>
            <MyText>
              Отбракововать этот код агрегата, но не отбраковывать вложения
            </MyText>
            <BtnStyle
              title="Отбраковать агрегат"
              color={error}
              disabled={isSubmitting}
              onPress={defectedAggr}
            />
            {
              <>
                <MyText>
                  Отбракововать этот код и всю цепочку агрегатов, но не
                  отбраковывать штучные коды
                </MyText>
                <BtnStyle
                  title="Отбр. агрегат и его вложения"
                  color={error}
                  disabled={isSubmitting}
                  onPress={() => defectedAggrNew(false)}
                />
              </>
            }
            {typeTask !== 'BUNDLE' && (
              <>
                <MyText>
                  Отбракововать этот код и всю цепочку, включая штучные коды
                </MyText>
                <BtnStyle
                  title="Отбраковать всю цепочку"
                  color={error}
                  disabled={isSubmitting}
                  onPress={() => defectedAggrNew(true)}
                />
              </>
            )}
          </>
        )}

        <BtnStyle
          title="    Отмена    "
          disabled={isSubmitting}
          onPress={cancelDefectFlow}
        />
      </View>
    );
  };

  const DefectedDMCompoent = () => {
    return (
      <View style={styles.infoContainer}>
        <MyText>Пометить как брак?</MyText>
        <Text style={styles.textDMValue}>{dmValue.dm}</Text>
        <View style={styles.buttonContainerSerialization}>
          <BtnStyle
            title="Отбраковать"
            color={error}
            disabled={isSubmitting}
            onPress={defectedDM}
          />
          <BtnStyle
            title="    Отмена    "
            disabled={isSubmitting}
            onPress={cancelDefectFlow}
          />
        </View>
      </View>
    );
  };

  const InfoComponent = () => {
    if (!dmDefected && !aggrDefected && !query) {
      return (
        <View style={styles.scanHintContainer}>
          <RenderCount />
          <GrayInfo text="Отсканируйте код маркировки, для его отбраковки" />
          <GrayInfo text="Отсканируйте код агрегации, и вы сможете:" />
          {/* <GrayInfo text="- разагрегировать агрегат" /> */}
          <GrayInfo text="- отбраковать код агрегата и разагрегировать вложения" />
          <GrayInfo text="- отбраковать код агрегата и вложенные коды" />
        </View>
      );
    } else if (dmDefected) {
      return <DefectedDMCompoent />;
    } else if (aggrDefected) {
      return <DefectedAggrComponent />;
    } else if (query) {
      return <QueryThisOrParrent />;
    }
  };

  const defectFlowActive = dmDefected || aggrDefected || query;

  const { scanFunc: defectScanFunc, arrayOverlayProps: defectArrayOverlay } =
    useDmInfoArrayCameraOverlay(scanDefected, tasksGreen);

  return (
    <View style={PublicCss.styles.containerAgregation}>
      {defectFlowActive ? <BackHandlerComponent /> : null}
      {async_state.scan_camera ? (
        <QRScan scanFunc={defectScanFunc} {...defectArrayOverlay}>
          <InfoComponent />
        </QRScan>
      ) : (
        <View>
          <BroadcastReceiverScaner scanFunc={scanDefected} />
          <InfoComponent />
        </View>
      )}
    </View>
  );
});

const styles = StyleSheet.create({
  containerDefected: {
    flex: 1,
    gap: 1,
    width: '100%',
  },
  infoContainer: {
    color: 'white',
    width: state.wDisplay,
    gap: '5%',
    flex: 1,
    padding: 10,
    justifyContent: 'center',
  },
  scanHintContainer: {
    width: '100%',
    flexGrow: 1,
    flexShrink: 1,
    minHeight: 0,
    padding: 10,
    gap: '5%',
    justifyContent: 'center',
  },
  textDMValue: {
    color: mastBlue,
    fontSize: 16,
  },
  buttonContainerSerialization: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  defectContainer: {
    flex: 1,
    gap: '8%',
    width: '100%',
    justifyContent: 'center',
  },
});
