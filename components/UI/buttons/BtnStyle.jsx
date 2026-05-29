// моя версия
// import { View, Button } from 'react-native';
// import React from 'react';

// export const BtnStyle = props => {
//   return (
//     <View style={props.style}>
//       <Button color={props.color} title={props.title} onPress={props.onPress} disabled={props.disabled}/>
//     </View>
//   );
// };
// версия гемени 1
import React from 'react';
import { Pressable, StyleSheet, Text } from 'react-native';

export const BtnStyle = ({ style, color, title, onPress, disabled }) => {
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      style={({ pressed }) => [
        styles.button,
        { backgroundColor: color || '#2196F3' }, // Ваш базовый синий цвет
        disabled && styles.disabled,
        pressed && styles.pressed,
        style, 
      ]}
    >
      <Text style={styles.text}>{title}</Text>
    </Pressable>
  );
};

const styles = StyleSheet.create({
  button: {
    height: 40, // Фиксированная аккуратная высота кнопки
    borderRadius: 5, // Мягкое современное закругление углов
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 12,
    // Легкая тень для объема (Android)
    elevation: 2,
    // Тень для iOS
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
  },
  pressed: {
    opacity: 0.95,
    transform: [{ scale: 0.99 }], // Легкий эффект нажатия (кнопка утапливается)
  },
  disabled: {
    backgroundColor: '#E5E7EB',
    elevation: 0,
    shadowOpacity: 0,
  },
  text: {
    color: '#ebebeb',
    fontSize: 14,
    fontWeight: '500', // Полужирный читаемый шрифт
    letterSpacing: 0.3, // Небольшое межбуквенное расстояние
  },
});
