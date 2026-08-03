import state_status from '../../state/state_status';

const ALREADY_SERIALIZED_PATTERN = /уже (сериализован|верифицирован)/i;

export const isAlreadySerializedError = error => {
  const message = String(
    error?.message || state_status.status_dm?.message || '',
  );
  return ALREADY_SERIALIZED_PATTERN.test(message);
};
