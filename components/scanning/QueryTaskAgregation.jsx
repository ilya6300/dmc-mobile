import {View, StyleSheet, Button} from 'react-native';
import React, {useEffect} from 'react';
import {MyText} from '../UI/MyText';
import state_aggregation from '../service/state/state_aggregation';
import {observer} from 'mobx-react-lite';

export const QueryTaskAgregation = observer(
  ({
    setQuery,
    setAggregationActive,
    autoScanBuffer,
    autoFlag,
    task,
    setLoadingPage,
    setAutoFlag,
  }) => {
    useEffect(() => {
      if (!autoFlag) {
        state_aggregation.getInfoThisAggregate(task.taskid);
      }
    }, []);

    const yesAggr = async () => {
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
        setAggregationActive(true);
        setLoadingPage(true);
        setQuery(false);
      }, 400);
    };

    const noAggr = async () => {
      setLoadingPage(true);
      setQuery(false);
      setAggregationActive(false);
      setAutoFlag(false);
      await state_aggregation.createListAgrehate(autoScanBuffer);
      if (autoFlag) {
        state_aggregation.getInfoThisAggregate(task.taskid);
      }
    };

    return (
      <View style={styles.containerSerialization}>
        <View style={{gap: 15}}>
          <MyText>
            Вы хотите произвести агрегацию во время сериализации? Нажмите -
            "Агрегировать"
          </MyText>
          <MyText>
            Если у Вас процесс агрегации это отдельная процедура, выберите -
            "Нет"
          </MyText>
        </View>
        <View style={styles.btnContainer}>
          <Button title="Агрегировать" onPress={yesAggr} />
          <Button title="            Нет             " onPress={noAggr} />
        </View>
      </View>
    );
  },
);

const styles = StyleSheet.create({
  containerSerialization: {
    flex: 1,
    width: '100%',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 50,
  },
  btnContainer: {
    width: '100%',
    display: 'flex',
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
});
