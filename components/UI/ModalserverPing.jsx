import {View, Text, StyleSheet, Animated} from 'react-native';
import React, {useEffect, useRef} from 'react';
import {mastYellow} from '../../style/var_style';
import {observer} from 'mobx-react-lite';

export const ModalserverPing = observer(() => {
  const progress = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const animation = Animated.loop(
      Animated.timing(progress, {
        toValue: 100,
        duration: 5000,
        useNativeDriver: false, // Используйте true, если анимация поддерживает нативный драйвер
      }),
    );

    animation.start();

    return () => {
      animation.stop(); // Останавливаем анимацию при размонтировании
    };
  }, []);

  const width = progress.interpolate({
    inputRange: [0, 100],
    outputRange: ['0%', '100%'],
  });

  return (
    <View style={styles.containerServerPing}>
      <Text style={styles.textServerPing}>
        Идёт запрос на сервер, подождите...
      </Text>
      <View style={styles.progressBarContainer}>
        <Animated.View
          style={{
            backgroundColor: mastYellow,
            height: 3,
            width: width,
          }}
        />
      </View>
    </View>
  );
});

const styles = StyleSheet.create({
  containerServerPing: {
    position: 'absolute',
    bottom: 40,
    backgroundColor: '#000000d6',
    width: '100%',
    padding: 5,
    zIndex: 999,
    borderRadius: 4,
  },
  textServerPing: {
    color: mastYellow,
  },
  progressBarContainer: {
    height: 3,
    backgroundColor: '#ffffff50', // Цвет фона прогресс-бара
    width: '100%',
    borderRadius: 2,
    overflow: 'hidden',
  },
});
