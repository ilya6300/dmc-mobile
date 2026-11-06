import { error, tasksGreen } from '../../style/var_style';
import {
  evaluateSerializationCodeCheck,
  overlayPresentationFromSerializationResult,
} from './serializationScanStatus.utils';

describe('overlayPresentationFromSerializationResult', () => {
  it('green ok for seed session result with status 11', () => {
    expect(
      overlayPresentationFromSerializationResult({
        acceptedSession: true,
        statusCode: 11,
      }),
    ).toEqual({ color: tasksGreen, label: 'ок' });
  });

  it('red miniMsg for foreign already serialized code', () => {
    expect(
      overlayPresentationFromSerializationResult({
        ok: false,
        statusCode: 11,
      }),
    ).toEqual({ color: error, label: 'ок' });
  });

  it('green for successful verify', () => {
    expect(overlayPresentationFromSerializationResult({ ok: true })).toEqual({
      color: tasksGreen,
      label: 'ок',
    });
  });
});

describe('evaluateSerializationCodeCheck', () => {
  const task = { taskid: 'T1', product: { gtin: '0460' } };

  it('rejects verified code', () => {
    expect(
      evaluateSerializationCodeCheck('dm1', { gtin: '0460', status: 30 }, task),
    ).toEqual({ ok: false, statusCode: 11 });
  });

  it('accepts fresh code', () => {
    expect(
      evaluateSerializationCodeCheck(
        'dm1',
        { gtin: '0460', status: 20, task: 'T1' },
        task,
      ),
    ).toEqual({ ok: true });
  });
});
