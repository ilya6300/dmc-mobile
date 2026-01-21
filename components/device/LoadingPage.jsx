import { View, Text, Image, StyleSheet } from 'react-native';
import logo_load from '../../android/app/src/icons/logo.jpg';
import React from 'react';
import state from '../service/state/state';
import state_version from '../service/state/state_version';

export const LoadingPage = () => {
  return (
    <View style={styles.loadContainer}>
      <Text style={styles.text}>
        Версия приложения: {state_version.version_app}
      </Text>
      <Image style={styles.logo} source={logo_load} />
      <Text style={styles.text}>
        Загружаю настройки и шаблоны, пожалуйста, подождите...
      </Text>
    </View>
  );
};

const styles = StyleSheet.create({
  loadContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  logo: {
    resizeMode: 'center',
    height: state.wDisplay,
    marginBottom: state.hDisplay * 0.05,
  },
  text: {
    fontSize: 16,
  },
});
