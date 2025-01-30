import {
  View,
  Text,
  StyleSheet,
  Button,
  Pressable,
  ScrollView,
} from 'react-native';
import React, {useEffect, useLayoutEffect, useState} from 'react';
import state from '../service/state/state';
import async_state from '../service/state/async_state';
import QRScan from '../scanning/QRScan';
import {BroadcastReceiverScaner} from '../scanning/BroadcastReceiverScaner';
import {GrayInfo} from '../UI/GrayInfo';
import state_aggregation from '../service/state/state_aggregation';
import apiRequest from '../service/api/api.request';
import {observer} from 'mobx-react-lite';
import {mastBlue, whiteBack} from '../../style/var_style';
import {req} from '../service/api/api.config';
import {ListPrinters} from '../agregation/ListPrinters';

const RePrinting = observer(() => {
  const [defineVisible, setDefineVisible] = useState(false);
  const [dmState, setDmState] = useState(null);
  // const [listPrintersFlag, setlistPrintersFlag] = useState(false);
  // const [listPrinters, setListPrinters] = useState([]);
  // const [dmID, setDmID] = useState(null);

  // const getListPrinter = async () => {
  //   const res = await apiRequest.getUnusedPrinters();
  //   console.log(res);
  //   console.log(
  //     'JSON.parse(async_state.prfffinter_reprinting)',
  //     typeof async_state.printer_reprinting,
  //   );
  //   const printerStateID = res.find(
  //     p => p.id === JSON.parse(async_state.printer_reprinting).id,
  //   );
  //   console.log(
  //     'printerStateID ====',
  //     printerStateID,
  //     async_state.printer_reprinting,
  //   );
  //   if (!printerStateID) {
  //     await async_state.getStoreData(
  //       'printer_reprinting',
  //       JSON.stringify({name: null}),
  //     );
  //     setlistPrintersFlag(true);
  //   }
  //   setListPrinters(res);
  // };

  // const selectedPrinter = async e => {
  //   // console.log('selectedPrinter', JSON.stringify(e));
  //   await async_state.getStoreData('printer_reprinting', JSON.stringify(e));
  //   setlistPrintersFlag(false);
  // };

  // useLayoutEffect(() => {
  //   console.log(
  //     'async_state.printer_reprinting sdsd',
  //     typeof async_state.printer_reprinting,
  //     // JSON.parse(async_state.printer_reprinting),
  //   );
  //   getListPrinter();
  //   // const printerStateID =
  //   if (async_state.printer_reprinting === '{"name":null}') {
  //     // const p = JSON.parse(async_state.printer_reprinting);
  //     // console.log('printer_reprinting', p, typeof p);
  //     setlistPrintersFlag(true);
  //   }
  // }, []);

  const defineDM = async dm_id => {
    //Определить вид КМ
    try {
      const dm = await apiRequest.dmInfo(dm_id);
      if (JSON.stringify(dm) !== '{}' && dm !== undefined) {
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
      state_aggregation.resetStructurListAggr();
      const resDm = await defineDM(dm_id);
      const task_dimensions = await apiRequest.getTask(resDm.dm.taskid);
      console.log(' -----key item---- ------', task_dimensions, resDm);
      if (task_dimensions === undefined) {
        return state.visibleMessageServer(
          true,
          'Задание удалено, повторная печать невозможна!',
        );
      }
      for (let key in task_dimensions.dimensions) {
        console.log('key item', task_dimensions.dimensions[key], key);
        if (key >= resDm.level) {
          state_aggregation.updateStructureListAggr({
            level: key,
            name: task_dimensions.dimensions[key].name,
            template: task_dimensions.dimensions[key].template,
          });
        }
      }
      setDefineVisible(true);
    } catch (e) {
      console.error(e);
    }
  };

  const selectRePrinting = async item => {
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
      if (Number(item.level) === 2) {
        console.log('dmState', dmState, 'item item item', item);
        const level0 = await apiRequest.getAggregationID(dmState.aggregate);
        const level1 = await apiRequest.getAggregationID(level0.parent_id);
        console.log('level0', level0);
        if (level0.parent_id === null) {
          return state.visibleMessageServer(
            true,
            `КМ не упакован в ${item.name}`,
          );
        }
        const level2 = await state_aggregation.rePrinting(level1.parent_id);
      }
      if (Number(item.level) === 3) {
        console.log('dmState', dmState, 'item item item', item);
        const level0 = await apiRequest.getAggregationID(dmState.aggregate);
        const level1 = await apiRequest.getAggregationID(level0.parent_id);
        const level2 = await apiRequest.getAggregationID(level1.parent_id);
        console.log('level0', level0);
        if (level0.parent_id === null) {
          return state.visibleMessageServer(
            true,
            `КМ не упакован в ${item.name}`,
          );
        }
        const level3 = await state_aggregation.rePrinting(level2.parent_id);
      }
    } else {
      console.log('reprint aggr', item, dmState);
      if (Number(dmState.level) === Number(item.level)) {
        await state_aggregation.rePrinting(dmState.unit_id);
      } else if (Number(dmState.level) + 1 === Number(item.level)) {
        // const levelNext = await apiRequest.getAggregationID(dmState.parent_id);
        await state_aggregation.rePrinting(dmState.parent_id);
      } else if (Number(dmState.level) + 2 === Number(item.level)) {
        const levelNext = await apiRequest.getAggregationID(dmState.parent_id);
        await state_aggregation.rePrinting(levelNext.parent_id);
      } else if (Number(dmState.level) + 3 === Number(item.level)) {
        const levelNext = await apiRequest.getAggregationID(dmState.parent_id);
        const levelNext2 = await apiRequest.getAggregationID(
          levelNext.parent_id,
        );
        await state_aggregation.rePrinting(levelNext2.parent_id);
      }
      // await state_aggregation.rePrinting(dmID);
    }
    setDefineVisible(false);
  };

  // const testPrint = async () => {
  //   await apiRequest.pingRePrinter();
  // };

  return (
    <View>
      <ListPrinters height={state.hDisplay * 0.75} />
      {/* <View>
        {async_state.printer_reprinting === '{"name":null}' ? (
          <Text
            style={styles.namePrinter}
            onPress={() => setlistPrintersFlag(!listPrintersFlag)}>
            Выберите принтер
          </Text>
        ) : (
          <View style={styles.namePrintingContainer}>
            <Text
              style={styles.namePrinter}
              onPress={() => setlistPrintersFlag(!listPrintersFlag)}>
              Принтер:
              {JSON.parse(async_state.printer_reprinting).name}
            </Text>
            <Text style={styles.namePrinter} onPress={testPrint}>
              ТЕСТ
            </Text>
          </View>
        )}
      </View>
      {listPrintersFlag ? (
        <ScrollView>
          {listPrinters.map(p => (
            <Pressable
              onPress={() => selectedPrinter(p)}
              style={styles.listPrinterComponent}
              key={p.id}>
              <Text
                style={[
                  styles.listPrinterComponentText,
                  styles.listPrinterComponentTextName,
                ]}>
                Имя: {p.name}
              </Text>
              <Text style={styles.listPrinterComponentText}>
                host: {p.host}
              </Text>
              <Text style={styles.listPrinterComponentText}>
                port: {p.port}
              </Text>
            </Pressable>
          ))}
        </ScrollView>
      ) : (
        <></>
      )} */}
      {!defineVisible ? (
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
      ) : (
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
            <Button
              onPress={() => setDefineVisible(false)}
              title={'   Закрыть    '}
            />
          </View>
        </View>
      )}
    </View>
  );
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
    width: '100%',
  },
  listPrinter: {},
  listPrinterComponent: {
    backgroundColor: mastBlue,
    borderRadius: 8,
    margin: 5,
    paddingBottom: 4,
    paddingTop: 4,
    paddingLeft: 6,
    paddingRight: 6,
  },
  listPrinterComponentTextName: {
    fontSize: 17,
  },
  listPrinterComponentText: {
    color: whiteBack,
  },
  namePrinter: {
    fontSize: 16,
    color: mastBlue,
  },
  namePrintingContainer: {
    flexDirection: 'row',
    flexWrap: 'nowrap',
    justifyContent: 'space-between',
  },
});

export default RePrinting;
