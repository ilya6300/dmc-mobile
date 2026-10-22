export const getNextParentId = node => {
  const parentId = node?.parent_id;
  if (parentId === null || parentId === undefined || parentId === '') {
    return null;
  }
  return parentId;
};

export const mapAggregationStatus = (statusCode, statusDmInfo) => {
  const entry = statusDmInfo?.find(s => s.status === statusCode);
  if (entry?.info) {
    return entry.info;
  }
  return `Статус ${statusCode}`;
};

export const mapNodeToRow = (node, statusDmInfo) => ({
  level: node.level,
  code: node.unit_id,
  taskid: node.taskid,
  number_in_task: node.number_in_task,
  weight: node.weight,
  status: mapAggregationStatus(node.status, statusDmInfo),
  statusCode: node.status,
});

export const fetchParentChain = async (
  aggregateId,
  getAggregationById,
  visited,
  statusDmInfo,
) => {
  const chain = [];
  const startNode = await getAggregationById(aggregateId);
  if (!startNode?.unit_id) {
    return chain;
  }

  chain.push(mapNodeToRow(startNode, statusDmInfo));

  let currentId = getNextParentId(startNode);
  while (currentId) {
    if (visited.has(currentId)) {
      break;
    }
    visited.add(currentId);

    const node = await getAggregationById(currentId);
    if (!node?.unit_id) {
      break;
    }

    chain.push(mapNodeToRow(node, statusDmInfo));
    currentId = getNextParentId(node);
  }

  return chain;
};
