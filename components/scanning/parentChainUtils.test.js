import {
  fetchParentChain,
  getNextParentId,
  mapAggregationStatus,
} from './parentChainUtils';

describe('parentChainUtils', () => {
  const statusDmInfo = [
    { status: 30, info: 'В обороте' },
    { status: 50, info: 'Выбыл' },
  ];

  const makeNode = (unit_id, parent_id, overrides = {}) => ({
    unit_id,
    parent_id,
    level: 1,
    taskid: 1362159,
    number_in_task: 2,
    weight: 1500,
    status: 30,
    ...overrides,
  });

  it('mapNodeToRow включает taskid', async () => {
    const getAggregationById = jest.fn(async id =>
      id === 'START' ? makeNode('START', null, { level: 0 }) : null,
    );
    const chain = await fetchParentChain(
      'START',
      getAggregationById,
      new Set(),
      statusDmInfo,
    );
    expect(chain[0].taskid).toBe(1362159);
  });

  describe('getNextParentId', () => {
    it('должен возвращать null при parent_id null', () => {
      expect(getNextParentId({ parent_id: null })).toBeNull();
    });

    it('должен возвращать null при parent_id undefined', () => {
      expect(getNextParentId({})).toBeNull();
      expect(getNextParentId({ parent_id: undefined })).toBeNull();
    });

    it('должен возвращать null при пустой строке parent_id', () => {
      expect(getNextParentId({ parent_id: '' })).toBeNull();
    });

    it('должен возвращать parent_id при валидном значении', () => {
      expect(getNextParentId({ parent_id: 'PARENT-1' })).toBe('PARENT-1');
    });
  });

  describe('mapAggregationStatus', () => {
    it('должен возвращать info из status_dm_info при совпадении status', () => {
      expect(mapAggregationStatus(30, statusDmInfo)).toBe('В обороте');
    });

    it('должен возвращать fallback при отсутствии статуса в справочнике', () => {
      expect(mapAggregationStatus(99, statusDmInfo)).toBe('Статус 99');
    });

    it('должен возвращать fallback при отсутствии status_dm_info', () => {
      expect(mapAggregationStatus(30, undefined)).toBe('Статус 30');
    });
  });

  describe('fetchParentChain', () => {
    it('должен возвращать только уровень 0 при отсутствии parent_id у стартового узла', async () => {
      const getAggregationById = jest.fn(async id =>
        id === 'START' ? makeNode('START', null, { level: 0 }) : null,
      );
      const visited = new Set();

      const chain = await fetchParentChain(
        'START',
        getAggregationById,
        visited,
        statusDmInfo,
      );

      expect(chain).toHaveLength(1);
      expect(chain[0].code).toBe('START');
      expect(chain[0].level).toBe(0);
      expect(getAggregationById).toHaveBeenCalledTimes(1);
      expect(getAggregationById).toHaveBeenCalledWith('START');
    });

    it('должен возвращать пустую цепочку если стартовый узел без unit_id', async () => {
      const getAggregationById = jest.fn(async () => ({}));
      const visited = new Set();

      const chain = await fetchParentChain(
        'MISSING',
        getAggregationById,
        visited,
        statusDmInfo,
      );

      expect(chain).toEqual([]);
      expect(getAggregationById).toHaveBeenCalledWith('MISSING');
    });

    it('должен возвращать цепочку из 1 предка', async () => {
      const nodes = {
        START: makeNode('START', 'P1'),
        P1: makeNode('P1', null, { level: 2, status: 50 }),
      };
      const getAggregationById = jest.fn(async id => nodes[id]);
      const visited = new Set();

      const chain = await fetchParentChain(
        'START',
        getAggregationById,
        visited,
        statusDmInfo,
      );

      expect(chain).toHaveLength(2);
      expect(chain[0].code).toBe('START');
      expect(chain[1]).toEqual({
        level: 2,
        code: 'P1',
        taskid: 1362159,
        number_in_task: 2,
        weight: 1500,
        status: 'Выбыл',
        statusCode: 50,
      });
      expect(visited.has('P1')).toBe(true);
    });

    it('должен возвращать цепочку из 3 предков (ближайший → корень)', async () => {
      const nodes = {
        START: makeNode('START', 'P1'),
        P1: makeNode('P1', 'P2', { level: 1 }),
        P2: makeNode('P2', 'P3', { level: 2 }),
        P3: makeNode('P3', null, { level: 3 }),
      };
      const getAggregationById = jest.fn(async id => nodes[id]);
      const visited = new Set();

      const chain = await fetchParentChain(
        'START',
        getAggregationById,
        visited,
        statusDmInfo,
      );

      expect(chain).toHaveLength(4);
      expect(chain.map(r => r.code)).toEqual(['START', 'P1', 'P2', 'P3']);
      expect(chain.map(r => r.level)).toEqual([1, 1, 2, 3]);
    });

    it('должен обрывать обход если API вернул узел без unit_id', async () => {
      const nodes = {
        START: makeNode('START', 'P1'),
        P1: makeNode('P1', 'P2'),
      };
      const getAggregationById = jest.fn(async id => {
        if (id === 'P2') {
          return undefined;
        }
        return nodes[id];
      });
      const visited = new Set();

      const chain = await fetchParentChain(
        'START',
        getAggregationById,
        visited,
        statusDmInfo,
      );

      expect(chain).toHaveLength(2);
      expect(chain.map(r => r.code)).toEqual(['START', 'P1']);
    });

    it('должен обрывать обход при цикле (id уже в visited)', async () => {
      const nodes = {
        START: makeNode('START', 'P1'),
        P1: makeNode('P1', 'P2', { level: 1 }),
        P2: makeNode('P2', 'P1', { level: 2 }),
      };
      const getAggregationById = jest.fn(async id => nodes[id]);
      const visited = new Set();

      const chain = await fetchParentChain(
        'START',
        getAggregationById,
        visited,
        statusDmInfo,
      );

      expect(chain).toHaveLength(3);
      expect(chain.map(r => r.code)).toEqual(['START', 'P1', 'P2']);
      expect(getAggregationById).toHaveBeenCalledTimes(3);
      expect(visited.has('P1')).toBe(true);
      expect(visited.has('P2')).toBe(true);
    });
  });
});
