import { IGroupAccess } from '@/stores/interfaces/roles/interface';

const isGroupAccess = (value: unknown): value is IGroupAccess => {
  return value !== null && typeof value === 'object' && 'childrens' in value;
};
export default isGroupAccess;
