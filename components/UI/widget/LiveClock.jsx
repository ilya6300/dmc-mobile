import React, { useState, useEffect } from 'react';
import { StyleSheet, Text } from 'react-native';
import { mastBlue } from '../../../style/var_style';

export const LiveClock = () => {
  const [time, setTime] = useState('');

  useEffect(() => {
    let timerId;

    const tick = () => {
      const now = new Date();
      const thisTime =
        now.toLocaleTimeString().replace(/:..$/, '') +
        ' ' +
        now.toLocaleDateString().replace(/.\d{4}$/, '');
      setTime(thisTime);

      // Рассчитываем задержку до следующей целой секунды (+ 10мс для страховки)
      // Это убирает визуальное "отставание" и синхронизирует часы с системой
      const delay = 1000 - (now.getMilliseconds() % 1000) + 10;
      timerId = setTimeout(tick, delay);

      console.log(
        '!now',
        now.toLocaleTimeString().replace(/:..$/, ''),
        now.toLocaleDateString().replace(/.\d{4}$/, ''),
        time,
      );
    };

    tick(); // Первый запуск

    return () => clearTimeout(timerId);
  }, []);

  return <Text style={styles.liveTime}>{time}</Text>;
};

const styles = StyleSheet.create({
  liveTime: {
    color: mastBlue,
  },
});
