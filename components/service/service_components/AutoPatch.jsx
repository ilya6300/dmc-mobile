import {useEffect} from 'react';
import apiRequest from '../api/api.request';
import {req} from '../api/api.config';

export const AutoPatch = () => {
  const pathAllDMTaskDebug = async task => {
    try {
      const res = await req.get(`dm/?size=100&number=0&taskid=${task}`);
      console.log('VVVVVVVVV ', res.data['data']['response']);
      const resTaskDM = res.data['data']['response'];
      resTaskDM.forEach(async dm => {
        const resPatch = await apiRequest.patchDM(dm.dm, {status: 20});
      });
      apiRequest.updateCountTask();
    } catch (e) {
      console.error(e);
    }
  };
  useEffect(() => {
    pathAllDMTaskDebug(1347196);
  }, []);
};
