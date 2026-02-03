import { View, Text, TextInput } from 'react-native';
import { MyText } from '../UI/MyText';
import React, { useEffect, useLayoutEffect, useState } from 'react';
import async_state from '../service/state/async_state';
import { observer } from 'mobx-react-lite';
import PublicCss from '../../style/PublicCss';

export const InputBruttoPackage = observer(() => {
  const [value, setValue] = useState(async_state.package_weight);

  useEffect(() => {
    console.log(
      '!async_state.package_weight',
      async_state.package_weight,
      value,
    );
    setValue(async_state.package_weight);
  }, []);

  const changeValue = e => {
    const value = String(e).replace(/\./, '').replace(/,/, '');
    console.log(typeof e, e, value);
    setValue(value);
    async_state.getStoreData(
      'package_weight',
      Number(String(e).replace(/\./, '').replace(/,/, '')),
    );
  };

  return (
    <View style={PublicCss.styles.btnContainer_sb}>
      <MyText>Вес поддона в кг:</MyText>
      <View style={PublicCss.styles.flxRow}>
        <TextInput
          style={[PublicCss.styles.blueText, { textAlign: 'right' }]}
          placeholder={`${async_state.package_weight}`}
          onChangeText={e =>
            async_state.getStoreData(
              'package_weight',
              Number(String(e).replace(/\./, '').replace(/,/, '')),
            )
          }
          value={`${async_state.package_weight}`}
          keyboardType="numeric"
        />
        <MyText>кг</MyText>
      </View>
    </View>
  );
});
