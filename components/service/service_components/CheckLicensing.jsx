import React, { useEffect } from 'react';
import routing from '../routing/routing';
import apiRequest from '../api/api.request';

export const CheckLicensing = () => {
  const limitTemer = 1800000; // Каждые 30 минут
  useEffect(() => {
    const timerID = setInterval(async () => {
      console.log('Проверка лицензии по таймеру');
      const res = await apiRequest.checkLicensing();
      if (res === 0) {
        routing.navigate('info');
      }
    }, limitTemer);
    return () => clearInterval(timerID);
  }, []);
};
