export const createWithDefectCountLock = queues => {
  return async (taskid, fn) => {
    const prev = queues.get(taskid) ?? Promise.resolve();
    const next = prev.then(() => fn());
    queues.set(taskid, next);
    try {
      return await next;
    } finally {
      if (queues.get(taskid) === next) {
        queues.delete(taskid);
      }
    }
  };
};

export const buildDefectsVUpdate = resCount => {
  const update = { defects: resCount.defects + 1 };
  if (resCount.verified > 0) {
    update.verified = resCount.verified - 1;
  }
  return update;
};
