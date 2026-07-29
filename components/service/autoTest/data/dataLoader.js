import apiRequest from '../../api/api.request';
import { fetchDmListByTaskId } from './autoTestApi';
import { mapDmListItem } from '../utils/gs1CodeBuilder';
import { DEFECT_STATUSES } from '../utils/constants';

const buildLevelCounters = aggregates => {
  const counters = {};
  if (!aggregates) {
    return counters;
  }
  Object.keys(aggregates).forEach(key => {
    const level = aggregates[key];
    counters[`level_${key}`] = {
      verified: level?.verified ?? 0,
      printed: level?.printed ?? 0,
      defects: level?.defects ?? 0,
    };
  });
  return counters;
};

export const loadAutoTestData = async taskid => {
  const dmResponse = await fetchDmListByTaskId(taskid);
  const list_dm = (dmResponse || [])
    .filter(
      item =>
        !item.aggregate && !DEFECT_STATUSES.includes(Number(item.status)),
    )
    .map(mapDmListItem);

  const task = await apiRequest.getTask(taskid);

  if (!task) {
    throw new Error(`Задание ${taskid} не найдено на сервере`);
  }
  if (!list_dm.length) {
    throw new Error(
      `Для задания ${taskid} не найдено подходящих штучных кодов`,
    );
  }

  const levelCounters = buildLevelCounters(task.aggregates);

  return {
    taskid,
    task,
    counters: {
      dm: {
        verified: task.count?.verified ?? 0,
        printed: task.count?.printed ?? 0,
        defects: task.count?.defects ?? 0,
      },
      ...levelCounters,
    },
    list_dm,
    list_aggregate: [],
    index_scan: 0,
  };
};
