import type { IDataTestidProp } from '@/utils/types/types';
import {
  ModelProduct,
  ModelCbed,
  ModelDetal,
  EntityTypes,
  ActionEntityTypes
} from '@sep-erp-server/zod-shared';

export interface IParentFilterType extends IDataTestidProp {
  isOne?: boolean;
  isPrint?: boolean;
  isShowDetal?: boolean;
}

export interface IParentItems {
  id: number;
  type: EntityTypes;
}

export type EntriesType = ModelDetal | ModelCbed | ModelProduct;

export type EntriesEntityType = EntriesType & {
  type: ActionEntityTypes;
};

export type EntityMap = Map<string, { entities: EntriesEntityType[] }>;

export interface IParentTableItems extends IDataTestidProp {
  items: EntriesEntityType[];
}

export interface IParentFilterEmits {
  (e: 'unmount-select', items: IParentItems[] | IParentItems | null): void;
}

export interface IParentFilterTableEmits {
  (e: 'unmount-remove', items: IParentItems[] | EntriesEntityType[]): void;
}
