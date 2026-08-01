jest.mock('../../api/api.request', () => ({
  __esModule: true,
  default: {
    getTask: jest.fn(),
  },
}));

jest.mock('../data/autoTestApi', () => ({
  fetchDmListByTaskId: jest.fn(),
}));

import apiRequest from '../../api/api.request';
import { fetchDmListByTaskId } from '../data/autoTestApi';
import { loadAutoTestData } from '../data/dataLoader';
import { GS1_SEPARATOR } from '../utils/constants';

describe('dataLoader', () => {
  const taskid = 1001;

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('должен загружать и маппить данные задания', async () => {
    fetchDmListByTaskId.mockResolvedValue([
      { dm: '01046', dm_tail: 'ABC', status: 10, aggregate: false },
      { dm: '01047', dm_tail: 'DEF', status: 50, aggregate: false },
      { dm: '01048', dm_tail: 'GHI', status: 10, aggregate: true },
    ]);
    apiRequest.getTask.mockResolvedValue({
      taskid,
      count: { verified: 5, printed: 10, defects: 1 },
      aggregates: {
        0: { verified: 2, printed: 3, defects: 0 },
      },
    });

    const data = await loadAutoTestData(taskid);

    expect(fetchDmListByTaskId).toHaveBeenCalledWith(taskid);
    expect(apiRequest.getTask).toHaveBeenCalledWith(taskid);
    expect(data.taskid).toBe(taskid);
    expect(data.list_dm).toHaveLength(1);
    expect(data.list_dm[0].code).toBe(`01046${GS1_SEPARATOR}ABC`);
    expect(data.counters.dm).toEqual({ verified: 5, printed: 10, defects: 1 });
    expect(data.counters.level_0).toEqual({ verified: 2, printed: 3, defects: 0 });
    expect(data.index_scan).toBe(0);
  });

  it('должен выбрасывать ошибку если задание не найдено', async () => {
    fetchDmListByTaskId.mockResolvedValue([
      { dm: '01046', dm_tail: 'ABC', status: 10, aggregate: false },
    ]);
    apiRequest.getTask.mockResolvedValue(null);

    await expect(loadAutoTestData(taskid)).rejects.toThrow(
      `Задание ${taskid} не найдено на сервере`,
    );
  });

  it('должен выбрасывать ошибку если нет подходящих штучных кодов', async () => {
    fetchDmListByTaskId.mockResolvedValue([
      { dm: '01046', status: 50, aggregate: false },
    ]);
    apiRequest.getTask.mockResolvedValue({ taskid, count: {} });

    await expect(loadAutoTestData(taskid)).rejects.toThrow(
      `Для задания ${taskid} не найдено подходящих штучных кодов`,
    );
  });

  it('должен обрабатывать пустой ответ fetchDmListByTaskId', async () => {
    fetchDmListByTaskId.mockResolvedValue(null);
    apiRequest.getTask.mockResolvedValue({ taskid, count: {} });

    await expect(loadAutoTestData(taskid)).rejects.toThrow(
      'не найдено подходящих штучных кодов',
    );
  });
});
