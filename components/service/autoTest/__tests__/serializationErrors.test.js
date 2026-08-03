jest.mock('../../state/state_status', () => ({
  __esModule: true,
  default: {
    status_dm: { error: false, message: '' },
  },
}));

import state_status from '../../state/state_status';
import { isAlreadySerializedError } from '../utils/serializationErrors';

describe('serializationErrors', () => {
  beforeEach(() => {
    state_status.status_dm = { error: false, message: '' };
  });

  it('должен определять ошибку по сообщению', () => {
    expect(
      isAlreadySerializedError(new Error('Код уже сериализован 01046...')),
    ).toBe(true);
  });

  it('должен определять ошибку из state_status', () => {
    state_status.status_dm.message = 'Код уже сериализован 01046';
    expect(isAlreadySerializedError(null)).toBe(true);
  });

  it('должен определять ошибку «уже верифицирован»', () => {
    expect(
      isAlreadySerializedError(new Error('Код уже верифицирован')),
    ).toBe(true);
  });

  it('должен возвращать false для других ошибок', () => {
    expect(isAlreadySerializedError(new Error('Код не найден'))).toBe(false);
  });
});
