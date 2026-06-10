import React, { useEffect, useState } from 'react';
import state_aggregation from '../../service/state/state_aggregation';
import { BtnStyle } from './BtnStyle';

export const BtnTimer = props => {
  const [time, setTime] = useState(props.time);

  const onPressFunc = () => {
    console.log(
      `Агрегирование кода ${state_aggregation.aggregationCollection.aggr_dm} отменено пользователем. Нажата кнопка выхода из контрольного окна проверки агрегатов. `,
    );
    props.onPress();
  };

  useEffect(() => {
    if (time <= 0) {
      return;
    }
    const intervalId = setInterval(() => {
      setTime(t => t - 1);
    }, 1000);

    return () => clearInterval(intervalId);
  }, [time]);

  return (
    <BtnStyle
      disabled={time !== 0}
      title={`${props.title} ${time !== 0 ? time : ''}`}
      onPress={time === 0 ? onPressFunc : null}
      style={props.style}
    />
  );
};
