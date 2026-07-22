import React, { useEffect, useState } from 'react';
import routing from '../routing/routing';
import apiRequest from '../api/api.request';
import state from '../state/state';

export const CheckLicensing = () => {
  const [checkAllowed, setCheckAllowed] = useState(false);
  const limitTimer = 9000; // Каждые 15 минут
  const checkLicensingFunc = async () => {
    const resLic = await apiRequest.checkLicensing();
    if (resLic === 0) {
      state.visibleMessageServer(false, 'Не найдена лицензия для данного устройства', 'error');
      routing.navigate('setting');
    }
  };
  useEffect(() => {
    if (checkAllowed) {
      setCheckAllowed(false);
      checkLicensingFunc();
    }
  }, [routing.pages]);
  useEffect(() => {
    const timerID = setInterval(async () => {
      setCheckAllowed(true);
    }, limitTimer);
    return () => clearInterval(timerID);
  }, []);
};
