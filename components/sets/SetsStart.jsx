import React, { useEffect, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import async_state from '../service/state/async_state';
import state_sets from '../service/state/state_sets';
import { observer } from 'mobx-react-lite';
import apiRequest from '../service/api/api.request';
import ListSets from './ListSets';
import SetNew from './SetNew';
import { GrayInfo } from '../UI/GrayInfo';
import QRScan from '../scanning/QRScan';
import { BroadcastReceiverScaner } from '../scanning/BroadcastReceiverScaner';
import state from '../service/state/state';
import state_aggregation from '../service/state/state_aggregation';
import { CheckSet } from './CheckSet';
import PublicCss from '../../style/PublicCss';

export const SetsStart = observer(() => {
  const [newSet, setNewSet] = useState(false);
  const [checkSet, setCheckSet] = useState(false);

  useEffect(() => {
    setNewSet(false);
    setCheckSet(false);
    state_sets.resetCollection();
    state_aggregation.setParameters('modal_printer_flag', false);
  }, [state_sets.type_sets]);

  const assemblySet = async e => {
    await state_sets.assemblyStructure(e);
    setNewSet(true);
  };
  const scanFunc = async dm_id => {
    try {
      const res = await apiRequest.getAggregationID(dm_id.dm);
      if (res) {
        const taskRes = await apiRequest.getTask(res.taskid);
        if (taskRes && taskRes.product.type === 'BUNDLE') {
          let checkLenght = true;
          await state_sets.assemblyStructure(taskRes);
          await state_sets.assemblyGroup(dm_id.dm);
          console.log(
            '!state_sets.setCollection.set',
            state_sets.setCollection.set,
          );
          state_sets.setCollection.set.forEach(gtin => {
            if (gtin.data.length === 0) {
              checkLenght = false;
            }
          });
          
          if (!checkLenght) {
            return state.visibleMessageServer(
              true,
              'Код набора не имеет вложений или собран некорректно',
            );
          }
          setCheckSet(true);
        } else {
          return state.visibleMessageServer(
            true,
            `${dm_id.dm} не является набором`,
          );
        }
      } else {
        return state.visibleMessageServer(
          true,
          `Набор ${dm_id.dm} не найден в БД`,
        );
      }
    } catch (e) {
      console.error(e);
    }
  };

  if (!newSet && !checkSet) {
    return (
      <View style={PublicCss.styles.containerAgregation}>
        {state_sets.type_sets === 'new' ? (
          <ListSets assemblySet={assemblySet} />
        ) : (
          <>
            {async_state.scan_camera ? (
              <QRScan scanFunc={scanFunc}>
                <GrayInfo text="Отсканируйте код набора, чтобы проверить его состав" />
              </QRScan>
            ) : (
              <>
                <BroadcastReceiverScaner scanFunc={scanFunc} />
                <GrayInfo text="Отсканируйте код набора, чтобы проверить его состав" />
              </>
            )}
          </>
        )}
      </View>
    );
  }
  if (newSet) {
    return <SetNew setNewSet={setNewSet} />;
  }
  if (checkSet) {
    return <CheckSet setCheckSet={setCheckSet} />;
  }
});

const styles = StyleSheet.create({
  containerAgregation: {
    flex: 1,
    height: '100%',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
  },
  containerScaner: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  infoText: {
    color: 'white',
    backgroundColor: async_state.scan_camera ? '#00000030' : 'none',
    padding: 5,
    borderRadius: 8,
    fontSize: 22,
    marginTop: 25,
  },
});
