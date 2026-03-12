import { View, Text, StyleSheet, Button } from 'react-native';
import React, { useEffect, useState } from 'react';
import state from '../service/state/state';
import async_state from '../service/state/async_state';
import QRScan from '../scanning/QRScan';
import { BroadcastReceiverScaner } from '../scanning/BroadcastReceiverScaner';
import { GrayInfo } from '../UI/GrayInfo';
import state_aggregation from '../service/state/state_aggregation';
import apiRequest from '../service/api/api.request';
import { observer } from 'mobx-react-lite';
import { error, mastBlue, whiteBack } from '../../style/var_style';
import { ListPrinters } from '../agregation/ListPrinters';
import state_debug from '../service/state/state_debug';
import auto_test_state from '../service/state/auto_test_state';
import state_scan_code from '../service/state/state_scan_code';
import PublicCss from '../../style/PublicCss';
import { SwiftSettingComponent } from '../setting/SwiftSettingComponent';
import { ListTemplatesFree } from '../agregation/ListTemplatesFree';

const RePrinting = observer(() => {
  const [defineVisible, setDefineVisible] = useState(false);
  const [dmState, setDmState] = useState(null);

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

  useEffect(() => {
    return;
    if (auto_test_state.auto_test) {
      auto_test_state.autoTesting(scanDM, setDefineVisible);
    }
  }, []);

  useEffect(() => {
    return;
    if (auto_test_state.auto_test) {
      setTimeout(() => {
        selectRePrinting(
          state_aggregation.structure_list_aggregation[
            auto_test_state.reprint_indx
          ],
        );
        auto_test_state.setParametrs(
          'reprint_indx',
          auto_test_state.reprint_indx >= 4 ? 0 : auto_test_state.reprint_indx,
        );
      }, 2000);
    }
  }, [auto_test_state.manual_start && defineVisible]);

  const updateVisibleNameBtn = async dmState => {
    try {
      console.log('!updateVisibleNameBtn 1', dmState);
      let visibleLvl = dmState.dm.level ? dmState.dm.level : 0;
      let parent = dmState.dm?.dm
        ? dmState.dm?.aggregate
        : dmState.dm?.parent_id;
      state_aggregation.updateStructureItemAggr(visibleLvl, 'visible', true);
      console.log('!!!', state_aggregation.structure_list_aggregation);
      if (parent === null || parent === '') return;
      if (dmState.dm?.parent_id) {
        console.log('!visibleLvl++');
        visibleLvl++;
      }

      const intervalID = setInterval(async () => {
        const res = await apiRequest.getAggregationID(parent);
        if (res) {
          state_aggregation.updateStructureItemAggr(res.level, 'visible', true);
          if (res.parent_id === null || res.parent_id === '' || res.status === 50) {
            clearInterval(intervalID);
          } else {
            parent = res.parent_id;
            visibleLvl++;
          }
          console.log('!updateVisibleNameBtn 2', visibleLvl, res.parent_id);
        } else {
          clearInterval(intervalID);
        }
      }, 300);
    } catch (e) {
      console.error(e);
    }
  };

  const scanDM = async dm_id => {
    state_scan_code.setParametrs('this_lvl', false);
    try {
      state_aggregation.resetStructurListAggr();
      const resDm = await defineDM(dm_id.dm);
      console.log(resDm);
      if (!resDm) return state.visibleMessageServer(true, 'Код не найден в БД');

      if (resDm.dm.status === 50)
        return state.visibleMessageServer(
          true,
          'Печать невозможна. Код отбракован',
        );
      const task_dimensions = await apiRequest.getTask(resDm.dm.taskid);
      if (task_dimensions === undefined) {
        return state.visibleMessageServer(
          true,
          'Задание удалено, повторная печать невозможна!',
        );
      }
      for (let key in task_dimensions.dimensions) {
        if (key >= resDm.level) {
          state_aggregation.updateStructureListAggr({
            level: key,
            name: task_dimensions.dimensions[key].name,
            template: task_dimensions.dimensions[key].template,
            visible: false,
          });
        }
      }
      if (state_aggregation.structure_list_aggregation.length === 0) {
        return state.visibleMessageServer(
          true,
          'В рамках задания отсутвует отсканированный уровень агрегации, проверьте задание',
        );
      }
      console.log(
        '!state_aggregation.structure_list_aggregation',
        state_aggregation.structure_list_aggregation,
      );
      updateVisibleNameBtn(resDm);
      setDefineVisible(true);
    } catch (e) {
      state_debug.addRowDebugAction(`Cбор структуры упаковок`, `${e}`, error);
    }
  };

  const selectRePrinting = async item => {
    if (Number(dmState.level) === Number(item.level)) {
      console.log('Да');
    } else {
      console.log('Нет');
    }

    try {
      if (Number(dmState.level) === Number(item.level)) {
        state_scan_code.setParametrs('this_lvl', true);
        await state_aggregation.rePrinting(dmState.unit_id);
      } else if (Number(dmState.level) === Number(item.level) + 1) {
        await state_aggregation.rePrinting(dmState.parent_id);
      } else if (dmState.level === undefined) {
        if (Number(item.level) === 0) {
          await state_aggregation.rePrinting(dmState.aggregate);
        } else if (Number(item.level) === 1) {
          const level0 = await apiRequest.getAggregationID(dmState.aggregate);
          if (level0.parent_id === null) {
            return state.visibleMessageServer(
              true,
              `КМ не упакован в ${item.name}`,
            );
          }
          const level1 = await state_aggregation.rePrinting(level0.parent_id);
        } else if (Number(item.level) === 2) {
          const level0 = await apiRequest.getAggregationID(dmState.aggregate);
          const level1 = await apiRequest.getAggregationID(level0.parent_id);
          if (level0.parent_id === null) {
            return state.visibleMessageServer(
              true,
              `КМ не упакован в ${item.name}`,
            );
          }
          const level2 = await state_aggregation.rePrinting(level1.parent_id);
        } else if (Number(item.level) === 3) {
          const level0 = await apiRequest.getAggregationID(dmState.aggregate);
          const level1 = await apiRequest.getAggregationID(level0.parent_id);
          const level2 = await apiRequest.getAggregationID(level1.parent_id);
          if (level0.parent_id === null) {
            return state.visibleMessageServer(
              true,
              `КМ не упакован в ${item.name}`,
            );
          }
          const level3 = await state_aggregation.rePrinting(level2.parent_id);
        }
      } else {
        if (Number(dmState.level) === Number(item.level)) {
          await state_aggregation.rePrinting(dmState.unit_id);
        } else if (Number(dmState.level) + 1 === Number(item.level)) {
          await state_aggregation.rePrinting(dmState.parent_id);
        } else if (Number(dmState.level) + 2 === Number(item.level)) {
          const levelNext = await apiRequest.getAggregationID(
            dmState.parent_id,
          );
          await state_aggregation.rePrinting(levelNext.parent_id);
        } else if (Number(dmState.level) + 3 === Number(item.level)) {
          const levelNext = await apiRequest.getAggregationID(
            dmState.parent_id,
          );
          const levelNext2 = await apiRequest.getAggregationID(
            levelNext.parent_id,
          );
          await state_aggregation.rePrinting(levelNext2.parent_id);
        }
      }
    } catch (e) {
      state_debug.addRowDebugAction(
        `Повтор печати`,
        `Функция selectRePrinting, ошибка обработки кода`,
        error,
      );
    } finally {
      // auto_test_state.setParametrs(
      //   'reprint_indx',
      //   auto_test_state.reprint_indx >= 4 ? 0 : auto_test_state.reprint_indx,
      // );
      setDefineVisible(false);
    }
  };

  return (
    <View style={PublicCss.styles.containerAgregation}>
      <SwiftSettingComponent
        style={styles.freePrinterContainer}
        styleText={styles.freePrinterText}
        name="Свободный шаблон"
        async_name="template_free"
      />
      {async_state.template_free ? (
        <ListTemplatesFree height={state.hDisplay * 0.7} />
      ) : (
        <></>
      )}
      <ListPrinters height={state.hDisplay * 0.7} />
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
            {state_aggregation.structure_list_aggregation
              .filter(btn => btn.visible)
              .map(item => (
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
    // flex: 1,
    gap: 30,
    width: '100%',
    height: '80%',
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
  freePrinterContainer: {
    height: 'fit-content',
    justifyContent: 'flex-start',
    alignItems: 'flex-end',
    marginTop: 3,
    marginBottom: 3,
  },
  freePrinterText: { fontSize: 14 },
});

export default RePrinting;
