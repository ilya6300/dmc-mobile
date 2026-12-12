import apiRequest from '../service/api/api.request';
import state_status from '../service/state/state_status';
import state from '../service/state/state';
import state_aggregation from '../service/state/state_aggregation';
import { error, tasksGreen } from '../../style/var_style';

const emptyBarcode = () => ({
  type: '',
  code: '',
  gtin: '',
  production: '',
  status: '',
  dateProduction: '',
  dateSer: '',
  emission_date: '',
  task: '',
  date_task: '',
  status_task: '',
  aggregate: '',
  status_dm: '',
  crpt_status: undefined,
  weight: 0,
});

/**
 * Собирает модель карточки штучного КМ из ответа dmInfo (без повторного dmInfo).
 * @returns {Promise<{ barcode: object, classifyContext: object, taskObj: object | null } | null>}
 */
export const buildUnitBarcodeFromDmRecord = async dm => {
  if (dm == null || JSON.stringify(dm) === '{}' || dm === undefined) {
    return null;
  }
  const barcode = emptyBarcode();
  const classifyContext = { dbKind: 'unit', task: null };
  let taskObj = null;
  barcode.code = dm.dm;
  barcode.gtin = dm.gtin;
  barcode.weight = dm.weight;
  barcode.dateSer =
    dm.scandate !== '' && dm.scandate !== null && dm.scandate
      ? new Date(dm.scandate).toLocaleDateString()
      : '';
  const _dm_status = state_status.status_dm_info.find(
    s => dm.status === s.status,
  );
  barcode.status = _dm_status?.info ?? '';
  barcode.emission_date =
    dm.emission_date !== '' && dm.emission_date !== null && dm.emission_date
      ? new Date(dm.emission_date).toLocaleDateString()
      : '';
  const production = await apiRequest.getGtin(dm.gtin);
  barcode.production = production?.name ?? '';
  barcode.unit = production?.measure_unit ?? '';
  if (dm.taskid !== null) {
    barcode.task = dm.taskid;
    const task = await apiRequest.getTask(dm.taskid);
    taskObj = task;
    barcode.dateProduction =
      task?.mandate !== '' && task?.mandate !== null && task?.mandate
        ? new Date(task.mandate).toLocaleDateString()
        : '';
    barcode.date_task =
      task?.taskdate !== '' && task?.taskdate !== null && task?.taskdate
        ? new Date(task.taskdate).toLocaleDateString()
        : '';
    const _dm_status_task = state_status.status_task.find(
      s => task?.status === s.status,
    );
    barcode.status_task = _dm_status_task?.info ?? '';
    if (dm.status >= 30 && dm.status !== 50) {
      barcode.status_dm_color = tasksGreen;
    } else if (dm.status === 50 || dm.status === 70 || dm.status === 75) {
      barcode.status_dm_color = error;
    } else {
      barcode.status_dm_color = '';
    }
  } else {
    barcode.task = 'КМ не привязан к заданию';
  }
  if (dm.aggregate !== null) {
    barcode.aggregate = dm.aggregate;
  } else {
    barcode.aggregate = 'Не в агрегате';
  }
  barcode.parent_item_no = dm.parent_item_no;
  classifyContext.task = taskObj;
  return { barcode, classifyContext, taskObj };
};

/**
 * @param {object | null | undefined} aggregatInfo
 * @param {object | null | undefined} dm_id
 */
export const buildAggregateBarcode = (aggregatInfo, dm_id) => {
  const barcode = emptyBarcode();
  barcode.code = aggregatInfo?.unit_id ?? dm_id?.dm ?? '';
  barcode.weight = aggregatInfo?.weight ?? 0;
  barcode.unit = state_aggregation.all_product?.measure_unit ?? '';
  const _dm_status_task = state_status.status_dm_info.find(
    s => aggregatInfo?.status === s.status,
  );
  if (aggregatInfo?.status >= 30 && aggregatInfo?.status !== 50) {
    barcode.status_dm_color = tasksGreen;
  } else if (
    aggregatInfo?.status === 50 ||
    aggregatInfo?.status === 70 ||
    aggregatInfo?.status === 75
  ) {
    barcode.status_dm_color = error;
  } else {
    barcode.status_dm_color = '';
  }
  barcode.status_dm = _dm_status_task?.info ?? '';
  barcode.aggregate = aggregatInfo?.parent_id ?? null;
  barcode.parent_item_no = aggregatInfo?.parent_item_no;
  barcode.parent_layer_no = aggregatInfo?.parent_layer_no;
  return barcode;
};

export { emptyBarcode };
