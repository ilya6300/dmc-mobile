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
    throw new Error(
      `Не удалось загрузить список КМ для задания ${taskid} (status: ${res?.status ?? 'unknown'})`,
    );
  } catch (e) {
    console.error('autoTestApi.fetchDmListByTaskId', e);
    throw new Error(
      e?.response?.data?.detail ||
        e?.message ||
        `Ошибка загрузки списка КМ для задания ${taskid}`,
    );
  }
};
