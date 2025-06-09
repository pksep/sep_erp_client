import type { IDataTestidProp } from '@/utils/types/types';

export interface IParentFilterType extends IDataTestidProp {}

export interface IParentFilterEmits {
  (e: 'unmount', items: any): void;
}
