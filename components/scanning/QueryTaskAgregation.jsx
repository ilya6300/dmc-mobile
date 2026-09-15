import { View, StyleSheet, ScrollView } from 'react-native';

import React, { useEffect, useState } from 'react';

import { MyText } from '../UI/MyText';

import state_aggregation from '../service/state/state_aggregation';

import { observer } from 'mobx-react-lite';

import auto_test_state from '../service/state/auto_test_state';

import PublicCss from '../../style/PublicCss';

import { BtnStyle } from '../UI/buttons/BtnStyle';
import state from '../service/state/state';
import { truncateForButton } from '../service/utils/text.utils';
import { BackHandlerComponent } from '../UI/BackHandlerComponent';

export const QueryTaskAgregation = observer(

  ({

    setQuery,

    // setAggregationActive,

    autoScanBuffer,

    autoFlag,

    task,

    setLoadingPage,

    setAutoFlag,

  }) => {

    const [lvlAggr, setLvlAggr] = useState(null);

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

        // state_aggregation.setParameters('aggregationActive', {

        //   yes: true,

        //   level: e.level,

        // });

        state_aggregation.updateActiveLvlAggrSer('yes', true);

        state_aggregation.updateActiveLvlAggrSer('level', e.level);

        setLoadingPage(true);

        setQuery(false);

      }, 400);

    };



    const noAggr = async () => {

      console.log('Выбран режим сериализации без агрегации');

      setLoadingPage(true);

      setQuery(false);

      // state_aggregation.setParameters('aggregationActive', false);

      state_aggregation.updateActiveLvlAggrSer('yes', false);



      // setAggregationActive(false);

      setAutoFlag(false);

      await state_aggregation.createListAgrehate(autoScanBuffer);

      if (autoFlag) {

        state_aggregation.getInfoThisAggregate(task.taskid);

      }

    };



    // Автотестирование



    useEffect(() => {

      if (auto_test_state.auto_test) {

        clearInterval(auto_test_state.intervalID);

        const indxLevel = auto_test_state.indx;

        if (auto_test_state.autoTestTasks[indxLevel]?.level === 0) {

          noAggr();

        }

        if (auto_test_state.autoTestTasks[indxLevel]?.level === 1) {

          yesAggr({ level: 0 });

        }

        if (

          !auto_test_state.autoTestTasks[indxLevel] ||

          auto_test_state.autoTestTasks[indxLevel].level === 2

        ) {

          yesAggr({ level: 1 });

        }

      }

    }, []);



    if (lvlAggr === null || !lvlAggr) {

      return;

    } else {

      const ButtonsBlock = () => (

        <>

          {lvlAggr.map(l => (

            <BtnStyle

              key={l.name}

              title={truncateForButton(l.name, state.wDisplay)}

              onPress={() => yesAggr(l)}

            />

          ))}

          <BtnStyle title="Нет" onPress={noAggr} />

        </>

      );



      return (

        <View style={[PublicCss.styles.containerAgregation, styles.container]}>
          <BackHandlerComponent />
          <View style={styles.textBlock}>

            <MyText>

              Вы хотите произвести агрегацию во время сериализации? Выберите

              упаковку, до какого уровня будет происходит агрегация

            </MyText>

            <MyText>

              Если у Вас процесс агрегации это отдельная процедура, выберите -

              "Нет"

            </MyText>

          </View>

          {lvlAggr.length > 2 ? (

            <ScrollView

              style={styles.buttonsBottom}

              contentContainerStyle={styles.btnContainer}

              keyboardShouldPersistTaps="handled"

            >

              <ButtonsBlock />

            </ScrollView>

          ) : (

            <View style={[styles.buttonsBottom, styles.btnContainer]}>

              <ButtonsBlock />

            </View>

          )}

        </View>

      );

    }

  },

);



const styles = StyleSheet.create({

  container: {

    flex: 1,

  },

  textBlock: {

    gap: 15,

    width: '100%',

  },

  buttonsBottom: {

    width: '100%',

    marginTop: 'auto',

  },

  btnContainer: {

    width: '100%',

    flexDirection: 'column',

    gap: 10,

  },

});


