import { req } from '../../api/api.config';
import { DM_LIST_SIZE } from '../utils/constants';

export const fetchDmListByTaskId = async (
  taskid,
  size = DM_LIST_SIZE,
  number = 0,
) => {
  try {
    const res = await req(
      `dm/?size=${size}&number=${number}&taskid=${taskid}`,
    );
    if (res?.status === 200) {
      return res.data.data.response;
    }
  } catch (e) {
    console.error('autoTestApi.fetchDmListByTaskId', e);
  }
  return null;
};
