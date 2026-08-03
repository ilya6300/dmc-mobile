import { View, StyleSheet, Button } from 'react-native';
import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { MyText } from '../UI/MyText';
import state_aggregation from '../service/state/state_aggregation';
import { observer } from 'mobx-react-lite';
import PublicCss from '../../style/PublicCss';
import autoTestStore from '../service/autoTest/store/autoTestStore';

export const QueryTaskAgregation = observer(
  ({
    setQuery,
    autoScanBuffer,
    autoFlag,
    task,
    setLoadingPage,
    setAutoFlag,
  }) => {
    const [lvlAggr, setLvlAggr] = useState(null);
    const noAggrRef = useRef(async () => {});
    const yesAggrRef = useRef(async () => {});

    useEffect(() => {
      if (!autoFlag) {
        state_aggregation.getInfoThisAggregate(task.taskid);
      }
      const res = state_aggregation.getDimensions(task);
      if (res) {
        let aggrList = state_aggregation.structure_list_aggregation;
        if (aggrList.length > 2) {
          aggrList.length = 2;
        }
        state_aggregation.setParameters('type_aggretion', 'serialization');
        setLvlAggr(aggrList);
      }
    }, []);

    const noAggr = async () => {
      console.log('Выбран режим сериализации без агрегации');
      setLoadingPage(true);
      setQuery(false);
      state_aggregation.updateActiveLvlAggrSer('yes', false);
      setAutoFlag(false);
      await state_aggregation.createListAgrehate(autoScanBuffer);
      if (autoFlag) {
        state_aggregation.getInfoThisAggregate(task.taskid);
      }
    };

    noAggrRef.current = noAggr;

    useLayoutEffect(() => {
      if (!__DEV__ || lvlAggr === null || !lvlAggr?.length) {
        return undefined;
      }

      const answerNo = () => noAggrRef.current();
      const answerLevel = level => {
        const item = lvlAggr.find(entry => entry.level === level);
        if (!item) {
          throw new Error(`QueryTaskAgregation: уровень ${level} не найден`);
        }
        return yesAggrRef.current(item);
      };
      autoTestStore.setQueryAggregationControls({ answerNo, answerLevel });
      autoTestStore.notifyQueryAggregationVisible();

      if (
        autoTestStore.autoAnswerNoAggregation &&
        autoTestStore.runStatus === 'running'
      ) {
        autoTestStore.setAutoAnswerNoAggregation(false);
        queueMicrotask(() => {
          answerNo();
        });
      }

      if (
        autoTestStore.autoAnswerLevel0Aggregation &&
        autoTestStore.runStatus === 'running'
      ) {
        autoTestStore.setAutoAnswerLevel0Aggregation(false);
        queueMicrotask(() => {
          answerLevel(0);
        });
      }

      return () => {
        autoTestStore.setQueryAggregationControls(null);
      };
    }, [lvlAggr]);

    const yesAggr = async e => {
      try {
        if (autoFlag) {
          await state_aggregation.createListAgrehate(autoScanBuffer.dm);
          await state_aggregation.addDMGroup(
            {
              dm: autoScanBuffer.dm,
              check: true,
            },
            autoScanBuffer.tail,
          );
        }
      } catch (e) {
        console.error('QueryTaskAgregation', e);
      }

      setAutoFlag(false);
      setTimeout(() => {
        console.log(`Выбран режим сериализации с агрегацией ${e.level} уровня`);
        state_aggregation.updateActiveLvlAggrSer('yes', true);
        state_aggregation.updateActiveLvlAggrSer('level', e.level);
        setLoadingPage(true);
        setQuery(false);
      }, 400);
    };

    yesAggrRef.current = yesAggr;

    if (lvlAggr === null || !lvlAggr) {
      return;
    } else {
      return (
        <View style={PublicCss.styles.containerAgregation}>
          <View style={{ gap: 15 }}>
            <MyText>
              Вы хотите произвести агрегацию во время сериализации? Выберите
              упаковку, до какого уровня будет происходит агрегация
            </MyText>
            <MyText>
              Если у Вас процесс агрегации это отдельная процедура, выберите -
              "Нет"
            </MyText>
          </View>
          <View style={styles.btnContainer}>
            {lvlAggr.map(l => (
              <Button key={l.name} title={l.name} onPress={() => yesAggr(l)} />
            ))}
            <Button title="            Нет             " onPress={noAggr} />
          </View>
        </View>
      );
    }
  },
);

const styles = StyleSheet.create({
  btnContainer: {
    width: '100%',
    flexDirection: 'column',
    gap: 15,
  },
});
