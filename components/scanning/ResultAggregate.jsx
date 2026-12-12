import { Button, StyleSheet, ScrollView, Text, View } from 'react-native';
import React from 'react';
import { MyText } from '../UI/MyText';
import state_aggregation from '../service/state/state_aggregation';
import { observer } from 'mobx-react-lite';
import { LoaderBlueRow } from '../UI/LoaderBlueRow';
import { AggrResultStructura } from './AggrResultStructura';
import { BtnStyle } from '../UI/buttons/BtnStyle';
import state from '../service/state/state';
import PublicCss from '../../style/PublicCss';
import { RenderMeasureUnit } from './RenderMeasureUnit';

export const ResultAggregate = observer(
  ({ setModalInfo, setAggregateFlag, result }) => {
    const styles = StyleSheet.create({
      resultContainerScanning: {
        // height: '100%',
        height: '90%',
        width: '100%',
        // paddingBottom: 40,
      },
      infoContainer: {
        marginTop: 10,
        fontSize: 17,
      },
      textMargin: {
        marginBottom: 10,
      },
      textResult: {
        fontWeight: '700',
      },
    });

    const closeResultContainer = () => {
      setAggregateFlag(false);
      setModalInfo(false);
    };

    // const RenderMeasureUnit = () => {
    //   if (
    //     result.weight !== 0 &&
    //     result.weight &&
    //     result.unit !== 'U' &&
    //     result.unit
    //   ) {
    //     return (
    //       <MyText style={styles.textMargin}>
    //         {
    //           state.list_measure_unit.find(item => item.unit === result.unit)
    //             .unitRu
    //         }{' '}
    //         агрегата:{' '}
    //         <Text style={styles.textResult}>
    //           {Number(result.weight / 1000)
    //             .toLocaleString('ru-RU', {
    //               minimumFractionDigits: 3,
    //               maximumFractionDigits: 3,
    //             })
    //             .replace(',', '.')}
    //         </Text>
    //         <Text>
    //           {
    //             state.list_measure_unit.find(item => item.unit === result.unit)
    //               .measureUnit
    //           }
    //         </Text>
    //       </MyText>
    //     );
    //   }
    // };
    return (
      <View style={PublicCss.styles.containerAgregation}>
        <ScrollView style={styles.resultContainerScanning}>
          <AggrResultStructura result={result} />
          <MyText style={styles.textMargin}>
            GTIN:{' '}
            <Text style={styles.textResult}>
              {state_aggregation.aggregationCollection.gtin}
            </Text>
          </MyText>
          <MyText style={styles.textMargin}>
            Продукция:{' '}
            <Text
              style={styles.textResult}
              numberOfLines={2}
              ellipsizeMode="tail"
            >
              {state_aggregation.all_product.name}
            </Text>
          </MyText>
          <MyText style={styles.textMargin}>
            Уровень агрегации:{' '}
            <Text style={styles.textResult}>
              {state_aggregation.aggregationCollection.level}
            </Text>
          </MyText>
          <MyText style={styles.textMargin}>
            Упаковка:{' '}
            <Text
              style={styles.textResult}
              numberOfLines={2}
              ellipsizeMode="tail"
            >
              {state_aggregation.aggregationCollection.pack_name}
            </Text>
          </MyText>
          {result.number_in_task && (
            <MyText style={styles.textMargin}>
              Номер агрегата:{' '}
              <Text
                style={styles.textResult}
                numberOfLines={2}
                ellipsizeMode="tail"
              >
                {result.number_in_task}
              </Text>
            </MyText>
          )}
          {result.parent_item_no && (
            <MyText style={styles.textMargin}>
              № вложения в агрегате:{' '}
              <Text
                style={styles.textResult}
                numberOfLines={2}
                ellipsizeMode="tail"
              >
                {result.parent_item_no}
              </Text>
            </MyText>
          )}
          {result.parent_layer_no && (
            <MyText style={styles.textMargin}>
              Номер Слоя:{' '}
              <Text
                style={styles.textResult}
                numberOfLines={2}
                ellipsizeMode="tail"
              >
                {result.parent_layer_no}
              </Text>
            </MyText>
          )}
          <MyText style={styles.textMargin}>
            Статус агрегата:{' '}
            <Text
              style={[{ color: result.status_dm_color }, styles.textResult]}
            >
              {result.status_dm}
            </Text>
          </MyText>
          <LoaderBlueRow crpt={state.structureDm.crpt} />
          <MyText style={styles.textMargin}>
            Номер задания:{' '}
            <Text style={styles.textResult}>
              {state_aggregation.aggregationCollection.task}
            </Text>
          </MyText>
          <MyText style={styles.textMargin}>
            Дата производства:{' '}
            <Text style={styles.textResult}>
              {new Date(
                state_aggregation.aggregationCollection.mandate,
              ).toLocaleDateString()}
            </Text>
          </MyText>
          <MyText style={styles.textMargin}>
            Дата задания:{' '}
            <Text style={styles.textResult}>
              {new Date(
                state_aggregation.aggregationCollection.taskdate,
              ).toLocaleDateString()}
            </Text>
          </MyText>
          <RenderMeasureUnit result={result} styles={styles} />
          <MyText style={styles.textMargin}>
            Комплектность:{' '}
            <Text style={styles.textResult}>
              {state_aggregation.aggregationCollection.group.length} из{' '}
              {state_aggregation.aggregationCollection.size}
              {state_aggregation.aggregationCollection.group.length ===
              state_aggregation.aggregationCollection.size
                ? ' (собрано)'
                : ' (некомплект)'}
            </Text>
          </MyText>
          <MyText>Список КМ в агрегате: </MyText>
          <ScrollView style={styles.infoContainer}>
            {state_aggregation.aggregationCollection.group.map((a, index) => (
              <MyText key={index}>{a.dm}</MyText>
            ))}
          </ScrollView>
        </ScrollView>
        <BtnStyle
          onPress={closeResultContainer}
          title="Закрыть"
          style={{ width: state.wDisplay * 0.9 }}
        />
      </View>
    );
  },
);
