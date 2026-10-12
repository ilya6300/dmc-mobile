import React, { useState, useEffect } from 'react';
import { StyleSheet, Text } from 'react-native';
import { mastBlue, tasksGreen } from '../../../style/var_style';
import state_version from '../../service/state/state_version';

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
    };

    tick(); // Первый запуск

    return () => clearTimeout(timerId);
  }, []);

  return (
    <Text style={styles.liveTime}>
      {time} ({state_version.version_app})
    </Text>
  );
};

const styles = StyleSheet.create({
  liveTime: {
    color: tasksGreen,
  },
});
