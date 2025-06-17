import type { IDataTestidProp } from '@/utils/types/types';
import {
  ModelProduct,
  ModelCbed,
  ModelDetal,
  EntityTypes
} from '@sep-erp-server/zod-shared';

export interface IParentFilterType extends IDataTestidProp {
  isOne?: boolean;
  isPrint?: boolean;
}

export interface IParentItems {
  id: number;
  type: EntityTypes;
}

export type EntityMap = Map<string, { entities: EntriesType[] }>;

export interface IParentTableItems extends IDataTestidProp {
  tableItems: EntityMap;
  items: IParentItems[];
}

export interface IParentFilterEmits {
  (e: 'unmount', items: IParentItems[]): void;
}

export interface IParentFilterTableEmits {
  (e: 'unmount-remove', inx: number): void;
}

export type EntriesType = ModelDetal | ModelCbed | ModelProduct;
