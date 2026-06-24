import { View, Text, StyleSheet, Button } from 'react-native';
import React, { useState } from 'react';
import QRScan from '../scanning/QRScan';
import { BroadcastReceiverScaner } from '../scanning/BroadcastReceiverScaner';
import async_state from '../service/state/async_state';
import { GrayInfo } from '../UI/GrayInfo';
import apiRequest from '../service/api/api.request';
import { error, mastBlue, tasksGreen } from '../../style/var_style';
import { MyText } from '../UI/MyText';
import state_debug from '../service/state/state_debug';
import state from '../service/state/state';
import state_aggregation from '../service/state/state_aggregation';
import PublicCss from '../../style/PublicCss';
import { BtnStyle } from '../UI/buttons/BtnStyle';
import state_task from '../service/state/state_task';

export const DefectComponent = () => {
  const [dmDefected, setDmDefected] = useState(false);
  const [aggrDefected, setAggrDefected] = useState(false);
  const [dmValue, setDmValue] = useState({
    dm: null,
    type: null,
    parent: null,
    parent_update: false,
  });
  const [countTask, setCountTask] = useState(null);
  const [aggregate, setAggregate] = useState(null);
  const [query, setQuery] = useState(false);
  const [dmFull, setDmFull] = useState(null);

  // отображение счётчиков
  const RenderCount = () => {
    if (
      async_state.visible_count_view &&
      state_task.counts_task !== null &&
      state_task.counts_task.length > 0
    ) {
      return (
        <View>
          <MyText>
            Отбраковано в задание:{' '}
            {state_aggregation.aggregationCollection.task}
          </MyText>
          {state_task.counts_task.map(item => (
            <MyText>
              {item.name}: <Text style={{ color: mastBlue }}>{item.count}</Text>
            </MyText>
          ))}
        </View>
      );
    }
  };

  const defectedDM = async () => {
    if (dmValue.parent !== null && dmValue.parent !== '') {
      return state.visibleMessageServer(
        true,
        'Нельзя отбраковать код, который находится в агрегате! Сперва проведите изъятие через быстрое или обычное изменение агрегата',
      );
    }
    try {
      const res = await apiRequest.patchDM(
        dmValue.dm,
        {
          status: 50,
          aggregate: null,
        },
        dmFull.status >= 30 ? 'defects_v' : 'defects',
        dmFull.taskid,
      );
      if (res) {
        await state_task.createStructureCounts(
          state_aggregation.aggregationCollection.task,
        );
        setDmDefected(false);
      }
    } catch (e) {
      state_debug.addRowDebugAction(`Ошибка отбраковки!`, `${e}`, error);
      console.error(e);
    }
  };

  const defectedAggrNew = async discard_dm => {
    if (dmValue.parent !== null && dmValue.parent !== '') {
      return state.visibleMessageServer(
        true,
        'Нельзя отбраковать код, который находится в агрегате! Сперва проведите изъятие через быстрое или обычное изменение агрегата',
      );
    }
    if (/PREAGGR_/.test(dmValue.dm)) {
      return state.visibleMessageServer(true, 'Нельзя отбраковать преагрегат');
    }
    const res = await apiRequest.deffectedAggregate(dmValue.dm, discard_dm);
    if (res) {
      if (discard_dm) {
        const resCountDM = await apiRequest.checkCountDM(
          state_aggregation.aggregationCollection.task,
        );
        if (resCountDM) {
          await apiRequest.updateCountTask(
            state_aggregation.aggregationCollection.task,
            {
              defects: resCountDM.defects + res.updated_dm,
              verified: resCountDM.verified - res.updated_dm,
            },
          );
        }
      }
      for (const [level, count] of Object.entries(res.updated_aggregates)) {
        const resCountAggr = await apiRequest.checkCountAggr(
          state_aggregation.aggregationCollection.task,
          level,
        );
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
      await state_task.createStructureCounts(
        state_aggregation.aggregationCollection.task,
      );
      setAggrDefected(false);
    } else {
      state.visibleMessageServer(true, 'Ошибка отбраковки!');
    }
  };

  // старая функция
  const defectedAggr = async () => {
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
        }
      } else {
        state.visibleMessageServer(
          true,
          'Ошибка отбраковки! Не удалось найти код',
        );
      }
    } catch (e) {
      state.visibleMessageServer(true, 'Ошибка отбраковки!', e);
      console.log(e);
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
    const res = await apiRequest.getAggregationID(dmValue.parent);

    const taskRes = await apiRequest.getTask(res.taskid);
    if (taskRes.product.type === 'BUNDLE') {
      return state.visibleMessageServer(
        false,
        'Запрещено отбраковывать код набора',
      );
    }
    if (res) {
      state_aggregation.updateItemAggregationCollection('level', res.level);
      setAggregate(res);
      setDmValue({ ...dmValue, dm: res.unit_id, parent: res.parent_id });
      setAggrDefected(true);
      setQuery(false);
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
          />
          <BtnStyle
            title="Его агрегат"
            style={{ width: state.wDisplay * 0.4 }}
            onPress={updateParentCode}
          />
        </View>
        <BtnStyle
          title="Отмена"
          style={{ width: state.wDisplay * 0.97 }}
          onPress={() => setQuery(false)}
        />
      </View>
    );
  };

  const scanDefected = async dm_id => {
    try {
      let res = await apiRequest.dmInfo(dm_id.dm);
      if (JSON.stringify(res) !== '{}' && res !== undefined) {
        if (res.status === 50) {
          return state.visibleMessageServer(true, 'Уже отбракован');
        }

        setDmFull(res);

        setDmValue({
          ...dmValue,
          dm: dm_id.dm,
          type: 'dm',
          parent: res.aggregate,
        });
        if (res.aggregate === null) {
          setDmDefected(true);
        } else {
          setQuery(true);
        }
      } else {
        resAggr = await apiRequest.getAggregationID(dm_id.dm);
        if (resAggr) {
          if (resAggr.status === 50) {
            return state.visibleMessageServer(true, 'Уже отбракован');
          }
          const taskRes = await apiRequest.getTask(resAggr.taskid);
          if (taskRes.product.type === 'BUNDLE') {
            return state.visibleMessageServer(
              false,
              'Запрещено отбраковывать код набора',
            );
          }
          state_aggregation.updateItemAggregationCollection(
            'task',
            resAggr.taskid,
          );
          setDmValue({
            ...dmValue,
            dm: resAggr.unit_id,
            type: 'aggr',
            parent: resAggr.parent_id,
          });
          setAggregate(resAggr);
          if (resAggr.parent_id === null) {
            setAggrDefected(true);
          } else {
            setQuery(true);
          }
        }
      }
    } catch (e) {
      state_debug.addRowDebugAction(`Ошибка отбраковки!`, `${e}`, error);
      console.error(e);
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
            <Button
              title="Отбр. только агрегат"
              color={error}
              onPress={() => defectedAggrNew(false)}
            />
            <MyText>Отбракововать этот код агрегата и его вложения</MyText>
            <Button
              title="Отбр. агрегат и вложения"
              color={error}
              onPress={() => defectedAggrNew(true)}
            />
          </>
        ) : (
          <>
            <MyText>
              Отбракововать этот код агрегата, но не отбраковывать вложения
            </MyText>
            <Button
              title="Отбраковать агрегат"
              color={error}
              onPress={defectedAggr}
            />
            <MyText>
              Отбракововать этот код и всю цепочку агрегатов, но не
              отбраковывать штучные коды
            </MyText>
            <Button
              title="Отбр. агрегат и его вложения"
              color={error}
              onPress={() => defectedAggrNew(false)}
            />
            <MyText>
              Отбракововать этот код и всю цепочку, включая штучные коды
            </MyText>
            <Button
              title="Отбраковать всю цепочку"
              color={error}
              onPress={() => defectedAggrNew(true)}
            />
          </>
        )}

        <Button
          title="    Отмена    "
          onPress={() => {
            setAggrDefected(false);
          }}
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
          <Button title="Отбраковать" color={error} onPress={defectedDM} />
          <Button
            title="    Отмена    "
            onPress={() => {
              setDmDefected(false);
            }}
          />
        </View>
      </View>
    );
  };

  const InfoComponent = () => {
    if (!dmDefected && !aggrDefected && !query) {
      return (
        <View style={styles.infoContainer}>
          <RenderCount />
          <GrayInfo text="Отсканируйте код марикровки, для его отбраковки" />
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

  return (
    <View style={PublicCss.styles.containerAgregation}>
      {async_state.scan_camera ? (
        <QRScan scanFunc={scanDefected}>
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
};

const styles = StyleSheet.create({
  containerDefected: {
    flex: 1,
    gap: 1,
    width: '100%',
    // alignItems: 'center',
    // justifyContent: 'center',
  },
  infoContainer: {
    color: 'white',
    // width: '100%',
    // height: '94%',
    gap: 10,
    height: '98%',
    // gap: 3,
    justifyContent: 'center',
  },
  // infoText: {
  //   fontSize: 17,
  // },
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
    gap: 10,
    width: '100%',
    justifyContent: 'center',
  },
});
