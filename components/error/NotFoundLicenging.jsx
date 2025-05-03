import React from 'react';
import {StyleSheet, Text, View} from 'react-native';
import { GrayInfo } from '../UI/GrayInfo';

export const NotFoundLicenging = () => {
  return (
    <View style={styles.container}>
      <GrayInfo text="Лицензия не найдена!"/> 
      <GrayInfo text="Чтобы начать пользоваться продуком, обратитесь в ООО 'МАСТ СОФТ'"/>
      <GrayInfo text="Свяжитесь с нами 88007775167"/>
    </View>
  );
};
const styles = StyleSheet.create({
  container: {
    width: '100%',
    height: '100%',
    // flexDirection: 'row',
    justifyContent: 'center',
    gap: 50,
    paddingLeft: 20,
    paddingRight: 20,
  },
});
