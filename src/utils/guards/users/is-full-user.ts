import { IFullUser } from '@/stores/interfaces/users';
import { isArray } from 'lodash';

export const isFullUser = (value: unknown): value is IFullUser => {
  return value !== null && typeof value === 'object' && 'remote_work' in value;
};

export const isArrayFullUser = (value: unknown): value is IFullUser[] => {
  return (
    value !== null &&
    typeof value === 'object' &&
    isArray(value) &&
    isFullUser(value[0])
  );
};
