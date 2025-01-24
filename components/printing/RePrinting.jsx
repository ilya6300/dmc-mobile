import {View, Text, StyleSheet, Button} from 'react-native';
import React, {useState} from 'react';
import state from '../service/state/state';
import async_state from '../service/state/async_state';
import QRScan from '../scanning/QRScan';
import {BroadcastReceiverScaner} from '../scanning/BroadcastReceiverScaner';
import {GrayInfo} from '../UI/GrayInfo';
import state_aggregation from '../service/state/state_aggregation';
import apiRequest from '../service/api/api.request';
import {observer} from 'mobx-react-lite';

const RePrinting = observer(() => {
  const [defineVisible, setDefineVisible] = useState(false);
  const [dmState, setDmState] = useState(null);

  const defineDM = async dm_id => {
    //Определить вид КМ
    try {
      const dm = await apiRequest.dmInfo(dm_id);
      if (JSON.stringify(dm) !== '{}') {
        if (dm.aggregate === null) {
          return state.visibleMessageServer(true, 'КМ не в агрегате');
        } else {
          setDmState(dm);
          const data = {
            dm: dm,
            type: 'dm',
            level: null,
          };
          return data;
        }
      } else {
        const aggr = await apiRequest.getAggregationID(dm_id);
        // console.log('] ] ] ] ] ] ] ] ] ] ] ] ] ] ] ', aggr);
        setDmState(aggr);
        const data = {
          dm: aggr,
          type: 'aggr',
          level: aggr.level,
        };
        return data;
      }
    } catch (e) {
      console.error(e);
    }
  };

  const scanDM = async dm_id => {
    try {
      // console.log(' ------- ------ dm_id ------ -------', dm_id);
      state_aggregation.resetStructurListAggr();
      const resDm = await defineDM(dm_id);
      const task_dimensions = await apiRequest.getTask(resDm.dm.taskid);
      if (task_dimensions === undefined) {
        return state.visibleMessageServer(
          true,
          'Задание удалено, повторная печать невозможна!',
        );
      }
      console.log('* * * * * * * * * * *', resDm, task_dimensions);
      for (let key in task_dimensions.dimensions) {
        console.log('key item', task_dimensions.dimensions[key]);
        state_aggregation.updateStructureListAggr({
          level: key,
          name: task_dimensions.dimensions[key].name,
          template: task_dimensions.dimensions[key].template,
        });
      }
      //   console.log(
      //     '* * * * * * * * * * *',
      //     state_aggregation.structure_list_aggregation,
      //   );

      //   await state_aggregation.rePrinting(dm_id);
      setDefineVisible(true);
    } catch (e) {
      console.error(e);
    }
  };

  const selectRePrinting = async item => {
    // console.log('item', item, 'dm', dmState.level);
    if (Number(dmState.level) === Number(item.level)) {
      await state_aggregation.rePrinting(dmState.unit_id);
    } else if (Number(dmState.level) === Number(item.level) + 1) {
      await state_aggregation.rePrinting(dmState.parent_id);
    }
    if (dmState.level === undefined) {
      if (Number(item.level) === 0) {
        await state_aggregation.rePrinting(dmState.aggregate);
      }
      if (Number(item.level) === 1) {
        console.log('dmState', dmState);
        const level0 = await apiRequest.getAggregationID(dmState.aggregate);
        console.log('level0', level0);
        if (level0.parent_id === null) {
          return state.visibleMessageServer(
            true,
            `КМ не упакован в ${item.name}`,
          );
        }
        const level1 = await state_aggregation.rePrinting(level0.parent_id);
      }
    }
    setDefineVisible(false);
  };

  if (!defineVisible) {
    return (
      <View style={styles.containerRe}>
        {async_state.scan_camera ? (
          <QRScan scanFunc={scanDM}>
            <Text style={styles.scanInfo}>
              Отсканируйте, код агрегата для повторной печати этикетки
            </Text>
          </QRScan>
        ) : (
          <View>
            <BroadcastReceiverScaner scanFunc={scanDM} />
            <GrayInfo text="Отсканируйте, код агрегата для повторной печати этикетки" />
          </View>
        )}
      </View>
    );
  } else {
    return (
      <View style={styles.containerRe}>
        <GrayInfo text="Какой уровень агрегации вы хотите распечатать повторно" />
        <View style={styles.containerReList}>
          {state_aggregation.structure_list_aggregation.map(item => (
            <Button
              onPress={() => selectRePrinting(item)}
              key={item.level}
              title={'    ' + item.name + '    '}
            />
          ))}
        </View>
      </View>
    );
  }
});

const styles = StyleSheet.create({
  containerRe: {
    flex: 1,
    gap: 30,
    width: '100%',
    alignItems: 'center',
    justifyContent: 'center',
  },
  scanInfo: {
    color: 'white',
    backgroundColor: async_state.scan_camera ? '#00000030' : 'none',
    padding: 5,
    borderRadius: 8,
    fontSize: 22,
    marginTop: 25,
  },
  containerReList: {
    // flex: 1,
    gap: 20,
    // display: 'flex',
    width: '100%',
    // alignItems: 'stretch',
    // justifyContent: 'stretch',
  },
});

export default RePrinting;
