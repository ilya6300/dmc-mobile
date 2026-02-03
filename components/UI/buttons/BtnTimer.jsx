import { Button } from 'react-native';
import React, { useEffect, useState } from 'react';

export const BtnTimer = props => {
  const [time, setTime] = useState(props.time);

  useEffect(() => {
    if (time <= 0) {
      return;
    }
    const intervalId = setInterval(() => {
      setTime(t => t - 1);
    }, 1000);

    console.log('!time', time);
    return () => clearInterval(intervalId);
  }, [time]);

  return (
    <Button
      disabled={time !== 0}
      title={`${props.title} ${time !== 0 ? time : ''}`}
      onPress={time === 0 ? props.onPress : null}
    />
  );
};
