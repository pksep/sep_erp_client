import type { IDataTestidProp } from '@/utils/types/types';
import { EntityTypes } from '@sep-erp-server/zod-shared';

export interface IParentFilterType extends IDataTestidProp {
  isOne?: boolean;
}

export interface IParentItems {
  id: number;
  type: EntityTypes;
}

export interface IParentFilterEmits {
  (e: 'unmount', items: IParentItems[]): void;
}
