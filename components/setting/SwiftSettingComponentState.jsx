import { TouchableOpacity, StyleSheet, View } from 'react-native';
import React from 'react';
import { MyText } from '../UI/MyText';
import { SwitchBtn } from '../UI/buttons/SwitchBtn';

export const SwiftSettingComponentState = ({
  name,
  onChange,
  style,
  styleText,
  active = false,
}) => {
  const handleClick = () => {
    // Передаём текущее значение, чтобы определить действие в родителе
    onChange?.(active);
  };

  return (
    <View style={[styles.containerSwitch, style]}>
      <TouchableOpacity onPress={handleClick} style={styles.textContainer}>
        <MyText style={[styles.textSwift, styleText]}>{name}</MyText>
      </TouchableOpacity>
      <SwitchBtn active={active} onValueChange={handleClick} />
    </View>
  );
};

const styles = StyleSheet.create({
  containerSwitch: {
    width: '100%',
    minHeight: 30,
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 20,
    alignItems: 'center',
  },
  textContainer: {
    width: '80%',
  },
  textSwift: {
    fontSize: 17,
  },
});
