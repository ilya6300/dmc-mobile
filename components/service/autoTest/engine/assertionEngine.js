import state_scan_code from '../../state/state_scan_code';

export const formatDate = value => {
  if (!value) {
    return '';
  }
  return new Date(value).toLocaleDateString();
};

export const normalizeDmCode = rawCode =>
  state_scan_code.scaningCode(rawCode).dm;

export const assertEqual = (actual, expected, label) => {
  if (actual !== expected) {
    return {
      pass: false,
      message: `${label}: ожидалось "${expected}", получено "${actual}"`,
      detail: `assertEqual failed\nlabel: ${label}\nexpected: ${expected}\nactual: ${actual}`,
    };
  }
  return { pass: true, message: `${label}: OK` };
};

export const assertNotEmpty = (value, label) => {
  if (value === '' || value === 0 || value == null) {
    return {
      pass: false,
      message: `${label}: пустое значение`,
      detail: `assertNotEmpty failed\nlabel: ${label}\nvalue: ${value}`,
    };
  }
  return { pass: true, message: `${label}: OK` };
};

export const assertRouteActive = (isActive, path) => {
  if (!isActive) {
    return {
      pass: false,
      message: `Маршрут "${path}" не активен`,
      detail: `Route ${path} is not active`,
    };
  }
  return { pass: true, message: `Маршрут "${path}": OK` };
};

export const assertDmInfoResult = (result, task, listDmItem) => {
  const expectedDateSer =
    listDmItem.scandate != null && listDmItem.scandate !== ''
      ? formatDate(listDmItem.scandate)
      : '';
  const expectedEmissionDate =
    listDmItem.emission_date != null && listDmItem.emission_date !== ''
      ? formatDate(listDmItem.emission_date)
      : '';

  const checks = [
    assertEqual(
      result.code,
      normalizeDmCode(listDmItem.code),
      'code',
    ),
    assertEqual(result.gtin, task.product.gtin, 'gtin'),
    assertEqual(result.production, task.product.name, 'production'),
    assertNotEmpty(result.status, 'status'),
    assertEqual(result.dateProduction, formatDate(task.mandate), 'dateProduction'),
    assertEqual(result.task, task.taskid, 'task'),
    assertEqual(result.date_task, formatDate(task.taskdate), 'date_task'),
    assertNotEmpty(result.status_task, 'status_task'),
    assertEqual(result.aggregate, 'Не в агрегате', 'aggregate'),
    assertEqual(result.dateSer, expectedDateSer, 'dateSer'),
    assertEqual(result.emission_date, expectedEmissionDate, 'emission_date'),
  ];

  const failed = checks.find(check => !check.pass);
  if (failed) {
    return failed;
  }

  return {
    pass: true,
    message: 'ResultComponent: все поля валидны',
  };
};

export const runAssertions = checks => {
  const failed = checks.find(check => !check.pass);
  if (failed) {
    return failed;
  }
  return { pass: true, message: 'OK' };
};

export const assertSerializationCounters = (
  countVerification,
  expectedVerified,
  dbCount,
) => {
  const checks = [
    assertEqual(countVerification, expectedVerified, 'count_verification'),
    assertEqual(dbCount?.verified, expectedVerified, 'checkCountDM.verified'),
  ];
  return runAssertions(checks);
};

export const assertLevel0AggregationCounters = (
  structureVerified,
  expectedLevel0Verified,
  dbAggrCount,
) => {
  const checks = [
    assertEqual(
      structureVerified,
      expectedLevel0Verified,
      'structure_list_aggregation[0].verified',
    ),
    assertEqual(
      dbAggrCount?.verified,
      expectedLevel0Verified,
      'checkCountAggr.verified',
    ),
  ];
  return runAssertions(checks);
};
