import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { GrayInfo } from '../UI/GrayInfo';
import state from '../service/state/state';
import { observer } from 'mobx-react-lite';
// import logoDMC from '../../android/app/src/icons/logo.jpg';

export const NotFoundLicenging = observer(() => {
  return (
    <View style={styles.container}>
      {/* <Image style={styles.logo} source={logoDMC} /> */}
      <View style={styles.nameContainer}>
        <Text style={styles.nameDMC}>DMC</Text>
        <Text style={styles.nameMobile}>mobile</Text>
      </View>
      <GrayInfo text="Лицензия не найдена!" />
      <GrayInfo text="Чтобы начать пользоваться продуком, обратитесь в ООО 'МАСТ СОФТ'" />
      <GrayInfo text="Свяжитесь с нами 88007775167" />
      <GrayInfo text={`ID устройства - ${state.device_id}`} />
    </View>
  );
});
const styles = StyleSheet.create({
  container: {
    width: '100%',
    height: '100%',
    // justifyContent: 'center',
    gap: state.hDisplay * 0.05,
    paddingTop: 40,
    paddingLeft: 20,
    paddingRight: 20,
  },
  nameContainer: {
    flexDirection: 'row',
    gap: 10,
    justifyContent: 'center',
    alignItems: 'flex-end',
    borderBottomColor: '#f0b323',
    borderBottomWidth: 5,
    borderStyle: 'solid',
  },
  nameDMC: {
    fontSize: 60,
    fontWeight: 600,
    color: '#236192',
  },
  nameMobile: {
    color: '#236192',
    fontSize: 30,
    paddingBottom: 12,
  },
});
