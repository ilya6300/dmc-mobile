import { Text, View } from 'react-native';
import React from 'react';
import { MyText } from '../UI/MyText';
import { observer } from 'mobx-react-lite';
import state from '../service/state/state';

export const RenderMeasureUnit = ({ result, styles }) => {
  if (
    result.weight !== null &&
    result.weight !== undefined &&
    result.unit !== 'U' &&
    result.unit
  ) {
    return (
      <MyText style={styles.textMargin}>
        {state.list_measure_unit.find(item => item.unit === result.unit).unitRu}{' '}
        :{' '}
        <Text style={styles.textResult}>
          {result.weight > 0
            ? `${Number(result.weight / 1000)
                .toLocaleString('ru-RU', {
                  minimumFractionDigits: 3,
                  maximumFractionDigits: 3,
                })
                .replace(',', '.')} `
            : '0 '}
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
