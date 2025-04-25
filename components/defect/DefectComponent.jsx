import {View, Text, StyleSheet, Button} from 'react-native';
import React, {useState} from 'react';
import QRScan from '../scanning/QRScan';
import {BroadcastReceiverScaner} from '../scanning/BroadcastReceiverScaner';
import async_state from '../service/state/async_state';
import {GrayInfo} from '../UI/GrayInfo';
import apiRequest from '../service/api/api.request';
import {error, mastBlue} from '../../style/var_style';
import {MyText} from '../UI/MyText';
import state_debug from '../service/state/state_debug';

export const DefectComponent = () => {
  const [dmDefected, setDmDefected] = useState(false);
  const [aggrDefected, setAggrDefected] = useState(false);
  const [dmValue, setDmValue] = useState(false);
  const [aggregate, setAggregate] = useState(null);

  const defectedDM = async () => {
    try {
      await apiRequest.patchDM(dmValue, {status: 50, aggregate: null});
      setDmDefected(false);
    } catch (e) {
      state_debug.addRowDebugAction(`Ошибка отбраковки!`, `${e}`, error);
      console.error(e);
    }
  };

  const defectedAggr = async (obj_dm, obj_aggr, boolean) => {
    try {
      if (aggregate.level === 0) {
        const listDM = await apiRequest.getAggregateList(aggregate.unit_id);
        listDM.forEach(async dm => {
          await apiRequest.patchDM(dm.dm, obj_dm);
        });
      }
      if (aggregate.level > 0) {
        const listDM = await apiRequest.getAllAggregates(aggregate.unit_id);
        listDM.forEach(async dm => {
          await apiRequest.upDateAggregationID(dm.unit_id, obj_aggr);
        });
      }
      if (boolean) {
        await apiRequest.upDateAggregationID(aggregate.unit_id, {
          status: 50,
          parent_id: '',
        });
      }
      setAggrDefected(false);
    } catch (e) {
      state_debug.addRowDebugAction(`Ошибка отбраковки!`, `${e}`, error);
      console.error(e);
    }
  };

  const scanDefected = async dm_id => {
    try {
      setDmValue(dm_id);
      let res = await apiRequest.dmInfo(dm_id);
      if (JSON.stringify(res) !== '{}' && res !== undefined) {
        setDmDefected(true);
      } else {
        res = await apiRequest.getAggregationID(dm_id);
        setAggregate(res);
        setAggrDefected(true);
      }
    } catch (e) {
      state_debug.addRowDebugAction(`Ошибка отбраковки!`, `${e}`, error);
      console.error(e);
    }
  };

  const DefectedAggrComponent = () => {
    return (
      <View style={styles.defectContainer}>
        <MyText style={styles.infoText}>
          Что вы хотите сделать с агрегатом?
        </MyText>
        <Text style={styles.textDMValue}>{dmValue}</Text>
        <MyText style={styles.infoText}>Разагрегировать без отбраковки?</MyText>
        <Button
          title="Без отбраковки"
          color={error}
          onPress={() => defectedAggr({aggregate: null}, {parent_id: null})}
        />
        <MyText style={styles.infoText}>
          Разагрегировать и отбракововать только код агрегата?
        </MyText>
        <Button
          title="Отбраковать агрегат"
          color={error}
          onPress={() =>
            defectedAggr({aggregate: null}, {parent_id: null}, true)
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
              {aggregate: null, status: 50},
              {parent_id: null, status: 50},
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
      <View style={styles.defectContainer}>
        <MyText style={styles.infoText}>Пометить как брак?</MyText>
        <Text style={styles.textDMValue}>{dmValue}</Text>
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
    if (!dmDefected && !aggrDefected) {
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
    }
  };

  return (
    <View style={styles.containerDefected}>
      {async_state.scan_camera ? (
        <QRScan scanFunc={scanDefected}>
          <InfoComponent />
        </QRScan>
      ) : (
        <BroadcastReceiverScaner scanFunc={scanDefected} />
      )}
      <InfoComponent />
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
    backgroundColor: async_state.scan_camera ? '#00000030' : 'none',
    flex: 1,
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
