import { Text, View } from 'react-native';
import React from 'react';
import { MyText } from '../UI/MyText';
import { observer } from 'mobx-react-lite';
import state from '../service/state/state';


export const RenderMeasureUnit = ({ result, styles }) => {
  if (
    result.weight !== 0 &&
    result.weight &&
    result.unit !== 'U' &&
    result.unit
  ) {
    return (
      <MyText style={styles.textMargin}>
        {state.list_measure_unit.find(item => item.unit === result.unit).unitRu}{' '}
        агрегата:{' '}
        <Text style={styles.textResult}>
          {Number(result.weight / 1000)
            .toLocaleString('ru-RU', {
              minimumFractionDigits: 3,
              maximumFractionDigits: 3,
            })
            .replace(',', '.')}
        </Text>
        <Text>
          {
            state.list_measure_unit.find(item => item.unit === result.unit)
              .measureUnit
          }
        </Text>
      </MyText>
    );
  }
};
