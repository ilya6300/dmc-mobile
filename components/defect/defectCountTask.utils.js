/** Валидный taskid для опроса счётчиков отбраковки (RenderCount). */
export const isValidDefectCountTaskId = taskId =>
  taskId != null && taskId !== '' && Number(taskId) > 0;

/** Taskid задания для обновления счётчиков после отбраковки агрегата. */
export const resolveDefectCountTaskId = (aggregate, collectionTask) =>
  aggregate?.taskid ?? collectionTask;