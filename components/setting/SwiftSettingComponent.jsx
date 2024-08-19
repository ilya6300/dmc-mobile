import {
  View,
  Text,
  TouchableOpacity,
  Switch,
  StyleSheet,
  Alert,
} from 'react-native';
import React, {useEffect, useState} from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

export const SwiftSettingComponent = props => {
  const [isEnabled, setIsEnabled] = useState(false);

  const checkSwitch = async () => {
    setIsEnabled(
      (await AsyncStorage.getItem(String(props.async_name))) === 'true'
        ? true
        : false,
    );
    console.log(await AsyncStorage.getItem(props.async_name));
  };
  useEffect(() => {
    checkSwitch();
  }, []);

  const toggleSwitch = async () => {
    if (props.async_name === 'scan_camera') {
      return Alert.alert(
        'Не выполнено',
        'В данной версии приложения, отключить функцию сканирования с помощью внутренней камеры невозможно.',
      );
    }
    const boolean = !isEnabled ? true : false;
    setIsEnabled(boolean);
    await AsyncStorage.setItem(String(props.async_name), String(boolean));
  };

  return (
    <TouchableOpacity onPress={toggleSwitch} style={styles.containerSwitch}>
      <Text style={styles.textSwift}>{props.name}</Text>
      <Switch
        thumbColor={isEnabled ? '#2196f3' : '#f4f3f4'}
        trackColor={isEnabled ? '#767577' : '#81b0ff'}
        onValueChange={toggleSwitch}
        value={isEnabled}
      />
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  containerSwitch: {
    width: '100%',
    height: 60,
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  textSwift: {
    color: 'black',
    fontSize: 17,
    width: '80%',
  },
});
