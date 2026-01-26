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

export const DefectComponent = () => {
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

  const defectedDM = async () => {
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
        console.log(`Отбракован ${dmValue.dm}. Задания ${dmFull.taskid}`);
        setDmDefected(false);
      }
    } catch (e) {
      state_debug.addRowDebugAction(`Ошибка отбраковки!`, `${e}`, error);
      console.error(e);
    }
  };

  const defectedAggr = async (obj_dm, obj_aggr, boolean) => {
    try {
      setAggrDefected(false);
      state_aggregation.setTaskID(
        state_aggregation.aggregationCollection.task,
        aggregate.level,
      );
      // Изменение кода с которым работаем
      if (boolean) {
        await apiRequest.upDateAggregationID(dmValue.dm, {
          status: 50,
          parent_id: null,
        });

        await state_debug.addRowDebugAction(
          `Отбраковка ${encodeURIComponent(dmValue.dm)}.`,
          ``,
          tasksGreen,
        );

        const reqAggr = await apiRequest.getAggregationID(dmValue.dm);
        if (reqAggr) {
          if (reqAggr.status === 50) {
            state.visibleMessageServer(true, 'Успешно отбраковано');
          } else {
            state.visibleMessageServer(true, 'Ошибка отбраковки!');
          }
        }
      } else {
        await apiRequest.upDateAggregationID(
          dmValue.dm,
          {
            parent_id: null,
          },
          'defect',
        );
        await state_debug.addRowDebugAction(
          `Изъятие ${encodeURIComponent(dmValue.dm)}.`,
          ``,
          tasksGreen,
        );
      }
      await state_debug.addRowDebugAction(
        `Начат процесс разогрегирования ${encodeURIComponent(
          aggregate.unit_id,
        )}.`,
        `Уровень агрегата ${aggregate.level}, Процесс - ${
          boolean ? 'отбраковка' : 'изъятие'
        }`,
        tasksGreen,
      );
      // Изменение вложений
      if (aggregate.level === 0) {
        // console.log('apiRequest.patchDM defects_v', obj_dm.status);
        const listDM = await apiRequest.getAggregateList(dmValue.dm);
        // проверяем, что есть статус для определения изъятия или брака
        if (listDM) {
          // console.log('apiRequest.patchDM defects_v listDM', listDM);
          if (obj_dm.status !== 50) {
            console.log('apiRequest.patchDM defects_v !== 50', obj_dm);
            for (i = 0; i <= listDM.length - 1; i++) {
              await apiRequest.patchDM(
                listDM[i].dm,
                obj_dm,
                'drop',
                aggregate.taskid,
              );
            }
          } else if (obj_dm.status === 50) {
            // console.log('apiRequest.patchDM defects_v == 50', obj_dm);
            for (i = 0; i < listDM.length; i++) {
              // console.log(
              //   'apiRequest.patchDM defects_v',
              //   listDM[i].dm,
              //   obj_dm,
              //   'defects_v',
              //   aggregate.taskid,
              // );
              await apiRequest.patchDM(
                listDM[i].dm,
                obj_dm,
                'defects_v',
                aggregate.taskid,
              );
            }
          }
        }
      }
      if (aggregate.level > 0) {
        state_aggregation.setTaskID(
          state_aggregation.aggregationCollection.task,
          aggregate.level - 1,
        );
        const listDM = await apiRequest.getAllAggregates(dmValue.dm);
        console.log(listDM, dmValue.dm, dmValue);
        await listDM.map(async dm => {
          const res = await apiRequest.upDateAggregationID(
            dm.unit_id,
            obj_aggr,
            listDM.length,
          );
          console.log('! отбраковка 0');
          if (!obj_aggr.status) return;
          if (res) {
            console.log('! отбраковка 0ю2 lvl', aggregate.level);

            // Метод изымающий вложения
            // if (resDM) {

            // Если основной код с которым работаем 1 уровня, то изымаем штучный ДМ
            if (aggregate.level === 1) {
              console.log('! обраковка  === 1', resDM, dm);
              const resDM = await apiRequest.getAggregateList(dm.unit_id);
              if (resDM) {
                const listDMAttach = resDM.map(d => d.dm);
                // console.log('resDMresDM', resDM, dm.unit_id, listDM);
                await apiRequest.patchListDM(
                  {
                    aggregate: null,
                    list_code: listDMAttach,
                  },
                  'drop',
                );
              }
            }
            // Если основной код с которым работаем 2 уровня, то изымаем коды агрегата
            if (aggregate.level > 1) {
              const resDM = await apiRequest.getAllAggregates(dm.unit_id);
              if (resDM) {
                const listDMAttach = resDM.map(d => d.unit_id);
                console.log('! обраковка > 2', listDMAttach);
                // console.log('resDMresDM', resDM, dm.unit_id, listDM);
                await apiRequest.upDateAggregationList({
                  parent_id: null,
                  list_code: listDMAttach,
                });
              }
            }
            // }
          }
        });
      }
      const reqAggr = await apiRequest.getAggregationID(dmValue.dm);
      console.log('reqAggrreqAggrreqAggr', reqAggr);
      if (reqAggr) {
        if (reqAggr.status === 50 && boolean) {
          state.visibleMessageServer(true, 'Успешно отбраковано');
        }
        if (reqAggr.status !== 50 && boolean) {
          state.visibleMessageServer(true, 'Ошибка отбраковки!');
        }
      } else {
        state.visibleMessageServer(true, 'Ошибка отбраковки!');
      }
    } catch (e) {
      state.visibleMessageServer(true, 'Ошибка отбраковки!');
      state_debug.addRowDebugAction(`Ошибка отбраковки!`, `${e}`, error);

      console.error(e);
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
    if (res) {
      setAggregate(res);
      // if (dmValue.type === 'dm') {
      setDmValue({ ...dmValue, dm: res.unit_id });
      // }
      // else {
      //   setDmValue({ ...dmValue, dm: res.parent_id });
      // }
      setAggrDefected(true);
      setQuery(false);
    }
  };

  const QueryThisOrParrent = () => {
    return (
      <View style={styles.infoContainer}>
        <MyText style={styles.infoText}>
          Вы хотите разогрегировать/отбраковать текущий код -{' '}
          <Text style={styles.textDMValue}>{dmValue.dm}</Text> или его агрегат{' '}
          <Text style={styles.textDMValue}>{dmValue.parent}</Text>?
        </MyText>

        <View style={styles.buttonContainerSerialization}>
          <Button title="  Этот код  " onPress={updateThisCode} />
          <Button title="Его агрегат" onPress={updateParentCode} />
        </View>
      </View>
    );
  };

  const scanDefected = async dm_id => {
    console.log(dm_id);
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
          console.log('resAggr', resAggr);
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
        <MyText style={styles.infoText}>
          Что вы хотите сделать с агрегатом?
        </MyText>
        <Text style={styles.textDMValue}>{dmValue.dm}</Text>
        <MyText style={styles.infoText}>Разагрегировать без отбраковки?</MyText>
        <Button
          title="Без отбраковки"
          color={error}
          onPress={() => defectedAggr({ aggregate: null }, { parent_id: null })}
        />
        <MyText style={styles.infoText}>
          Разагрегировать и отбракововать только код агрегата?
        </MyText>
        <Button
          title="Отбраковать агрегат"
          color={error}
          onPress={() =>
            defectedAggr({ aggregate: null }, { parent_id: null }, true)
          }
        />
        <MyText style={styles.infoText}>
          Разагрегировать и отбракововать всю вложенную продукцию?
        </MyText>
        <Button
          title="Отбр. агрегат и вложения"
          color={error}
          onPress={() =>
            defectedAggr(
              { aggregate: null, status: 50 },
              { parent_id: null, status: 50 },
              true,
            )
          }
        />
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
        <MyText style={styles.infoText}>Пометить как брак?</MyText>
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
          <GrayInfo text="Отсканируйте код марикровки, для его отбраковки" />
          <GrayInfo text="Отсканируйте код агрегации, и вы сможете:" />
          <GrayInfo text="- разагрегировать агрегат" />
          <GrayInfo text="- разагрегировать и отбраковать код агрегата" />
          <GrayInfo text="- разагрегировать и отбраковать код агрегата и вложенные коды" />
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
    gap: 10,
    width: '100%',
    alignItems: 'center',
    justifyContent: 'center',
  },
  infoContainer: {
    color: 'white',
    // backgroundColor: async_state.scan_camera ? '#00000030' : 'none',
    // flex: 1,
    width: '100%',
    height: '100%',
    gap: 10,
    justifyContent: 'center',
  },
  infoText: {
    fontSize: 17,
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
    gap: 10,
    width: '100%',
    justifyContent: 'center',
  },
});
