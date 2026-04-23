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
        setDmDefected(false);
      }
    } catch (e) {
      state_debug.addRowDebugAction(`Ошибка отбраковки!`, `${e}`, error);
      console.error(e);
    }
  };

  const defectedAggrNew = async discard_dm => {
    console.log(
      '!task',
      state_aggregation.aggregationCollection,
      state_aggregation.tasks,
    );
    const res = await apiRequest.deffectedAggregate(dmValue.dm, discard_dm);
    if (res) {
      console.log('!res.updated_aggregates,', res.updated_aggregates);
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
          console.log(
            '!resCountAggr',
            level,
            resCountAggr,
            resCountAggr.verified,
            count,
            resCountAggr.verified - count,
          );
          const result = await apiRequest.patchAggrCount(
            {
              verified: resCountAggr.verified - count,
              defects: resCountAggr.defects + count,
            },
            level,
          );
          if (result) {
            console.log('!resCountAffr 2', result);
          }
        }
      }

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
      if (thisAggr) {
        await apiRequest.upDateAggregationID(thisAggr.unit_id, {
          parent_id: null,
          status: 50,
        });
        state_aggregation.updateItemAggregationCollection(
          'level',
          thisAggr.level,
        );
        const listDM = await apiRequest.getAllAggregates(thisAggr.unit_id);
        if (listDM) {
          console.log('!listDM', listDM);
          for (const item of listDM) {
            console.log('!item', item);

            await apiRequest.upDateAggregationID(
              item.unit_id,
              { parent_id: null },
              1,
            );
          }
        }
        setAggrDefected(false);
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
  // const defectedAggr = async (obj_dm, obj_aggr, boolean) => {
  //   try {
  //     setAggrDefected(false);
  //     state_aggregation.setTaskID(
  //       state_aggregation.aggregationCollection.task,
  //       aggregate.level,
  //     );
  //     // Изменение кода с которым работаем
  //     if (boolean) {
  //       await apiRequest.upDateAggregationID(dmValue.dm, {
  //         status: 50,
  //         parent_id: null,
  //       });

  //       await state_debug.addRowDebugAction(
  //         `Отбраковка ${encodeURIComponent(dmValue.dm)}.`,
  //         ``,
  //         tasksGreen,
  //       );

  //       const reqAggr = await apiRequest.getAggregationID(dmValue.dm);
  //       if (reqAggr) {
  //         if (reqAggr.status === 50) {
  //           state.visibleMessageServer(true, 'Успешно отбраковано');
  //         } else {
  //           state.visibleMessageServer(true, 'Ошибка отбраковки!');
  //         }
  //       }
  //     }
  //     // else {
  //     //   await apiRequest.upDateAggregationID(
  //     //     dmValue.dm,
  //     //     {
  //     //       parent_id: null,
  //     //     },
  //     //     'defect',
  //     //   );
  //     //   await state_debug.addRowDebugAction(
  //     //     `Изъятие ${encodeURIComponent(dmValue.dm)}.`,
  //     //     ``,
  //     //     tasksGreen,
  //     //   );
  //     // }
  //     await state_debug.addRowDebugAction(
  //       `Начат процесс разагрегирования ${encodeURIComponent(
  //         aggregate.unit_id,
  //       )}.`,
  //       `Уровень агрегата ${aggregate.level}, Процесс - ${
  //         boolean ? 'отбраковка' : 'изъятие'
  //       }`,
  //       tasksGreen,
  //     );
  //     // Изменение вложений
  //     if (aggregate.level === 0) {
  //       const listDM = await apiRequest.getAggregateList(dmValue.dm);
  //       // проверяем, что есть статус для определения изъятия или брака
  //       if (listDM) {
  //         if (obj_dm.status !== 50) {
  //           for (i = 0; i <= listDM.length - 1; i++) {
  //             await apiRequest.patchDM(
  //               listDM[i].dm,
  //               obj_dm,
  //               'drop',
  //               aggregate.taskid,
  //             );
  //           }
  //         } else if (obj_dm.status === 50) {
  //           for (i = 0; i < listDM.length; i++) {
  //             await apiRequest.patchDM(
  //               listDM[i].dm,
  //               obj_dm,
  //               'defects_v',
  //               aggregate.taskid,
  //             );
  //           }
  //         }
  //       }
  //     }
  //     if (aggregate.level > 0) {
  //       state_aggregation.setTaskID(
  //         state_aggregation.aggregationCollection.task,
  //         aggregate.level - 1,
  //       );
  //       const listDM = await apiRequest.getAllAggregates(dmValue.dm);
  //       await listDM.map(async dm => {
  //         const res = await apiRequest.upDateAggregationID(
  //           dm.unit_id,
  //           obj_aggr,
  //           listDM.length,
  //         );
  //         if (!obj_aggr.status) return;
  //         if (res) {
  //           // Метод изымающий вложения
  //           // if (resDM) {

  //           // Если основной код с которым работаем 1 уровня, то изымаем штучный ДМ
  //           if (aggregate.level === 1) {
  //             const resDM = await apiRequest.getAggregateList(dm.unit_id);
  //             if (resDM) {
  //               const listDMAttach = resDM.map(d => d.dm);
  //               await apiRequest.patchListDM(
  //                 {
  //                   aggregate: null,
  //                   list_code: listDMAttach,
  //                 },
  //                 'drop',
  //               );
  //             }
  //           }
  //           // Если основной код с которым работаем 2 уровня, то изымаем коды агрегата
  //           if (aggregate.level > 1) {
  //             const resDM = await apiRequest.getAllAggregates(dm.unit_id);
  //             if (resDM) {
  //               const listDMAttach = resDM.map(d => d.unit_id);

  //               await apiRequest.upDateAggregationList({
  //                 parent_id: null,
  //                 list_code: listDMAttach,
  //               });
  //             }
  //           }
  //           // }
  //         }
  //       });
  //     }
  //     const reqAggr = await apiRequest.getAggregationID(dmValue.dm);
  //     if (reqAggr) {
  //       if (reqAggr.status === 50 && boolean) {
  //         state.visibleMessageServer(true, 'Успешно отбраковано');
  //       }
  //       if (reqAggr.status !== 50 && boolean) {
  //         state.visibleMessageServer(true, 'Ошибка отбраковки!');
  //       }
  //     } else {
  //       state.visibleMessageServer(true, 'Ошибка отбраковки!');
  //     }
  //   } catch (e) {
  //     state.visibleMessageServer(true, 'Ошибка отбраковки!');
  //     state_debug.addRowDebugAction(`Ошибка отбраковки!`, `${e}`, error);

  //     console.error(e);
  //   }
  // };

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
      console.log('!dm', dm);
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
          state_aggregation.updateItemAggregationCollection(
            'task',
            resAggr.taskid,
          );
          console.log('!resAggr', resAggr);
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
        {/* <MyText style={styles.infoText}>Разагрегировать без отбраковки?</MyText>
        <Button
          title="Без отбраковки"
          color={error}
          onPress={() => defectedAggr({ aggregate: null }, { parent_id: null })}
        /> */}
        {/* Если уровень 0 */}
        {aggregate.level === 0 ? (
          <>
            <MyText style={styles.infoText}>
              Отбракововать этот код агрегата, но не отбраковывать вложения
            </MyText>
            <Button
              title="Отбр. только агрегат"
              color={error}
              onPress={() => defectedAggrNew(false)}
            />
            <MyText style={styles.infoText}>
              Отбракововать этот код агрегата и его вложения
            </MyText>
            <Button
              title="Отбр. агрегат и вложения"
              color={error}
              onPress={() => defectedAggrNew(true)}
            />
          </>
        ) : (
          <>
            <MyText style={styles.infoText}>
              Отбракововать этот код агрегата, но не отбраковывать вложения
            </MyText>
            <Button
              title="Отбраковать агрегат"
              color={error}
              onPress={defectedAggr}
            />
            <MyText style={styles.infoText}>
              Отбракововать этот код и всю цепочку агрегатов, но не
              отбраковывать штучные коды
            </MyText>
            <Button
              title="Отбр. агрегат и его вложения"
              color={error}
              onPress={() => defectedAggrNew(false)}
            />
            <MyText style={styles.infoText}>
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
    height: '94%',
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
