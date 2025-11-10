import { View, Text, StyleSheet } from 'react-native';
import React from 'react';
import { MyText } from '../UI/MyText';
import PublicCss from '../../style/PublicCss';
import { observer } from 'mobx-react-lite';

export const ItemCardDocument = observer(props => {
  return (
    <View style={[styles.ItemContaimer, PublicCss.styles.backgroundText]}>
      <MyText>{props.d.product_name}</MyText>
      <View>
        <View style={styles.ItemInfo}>
          <MyText>Собрано:</MyText>
          <MyText style={PublicCss.styles.taskSerializationTextAmount}>
            {props.d.product_scan_count}
          </MyText>
          {props.d.product_count ? <MyText>из</MyText> : <></>}

          <MyText style={PublicCss.styles.taskSerializationTextAmount}>
            {props.d.product_count}
          </MyText>
        </View>
      </View>
    </View>
  );
});

const styles = StyleSheet.create({
  ItemContaimer: {
    gap: 2,
    marginBottom: 20,
  },
  ItemInfo: {
    width: '100%',
    flexDirection: 'row',
    gap: 15,
    alignItems: 'center',
  },
});
