import { EnumRecourceTable } from '@/components/Recources/enum/enum';
import type { IMaterialCatalogCounts } from '@/api/interface/material.interface';
import type {
  TMaterialSubtypeWithCounts,
  TMaterialTypeWithCounts
} from '@/extensions/interface/material-table';
import {
  ITableEmit,
  ITableLoadProps,
  ITableRefreshEmit
} from '@/UI/interfaces/interfaces';
import { IDataTestidProp } from '@/utils/types/types';
import {
  EnumEntityDeliveryItem,
  InstansMaterial,
  InstansTypeInstrument,
  ModelEquipment,
  ModelEquipmentPType,
  ModelEquipmentType,
  ModelInstrument,
  ModelInventary,
  ModelMaterial,
  ModelNameInstrument,
  ModelPInstrument,
  ModelPInventary,
  ModelPTInventary
} from '@pksep/zod-shared';

export type TRecourceType =
  | ModelEquipmentType
  | ModelNameInstrument
  | TMaterialTypeWithCounts
  | ModelPInventary;

export type TRecourceSubype =
  | ModelEquipmentPType
  | ModelPInstrument
  | TMaterialSubtypeWithCounts
  | ModelPTInventary;

export type TRecourceEntity =
  | ModelMaterial
  | ModelEquipment
  | ModelInventary
  | ModelInstrument;

export interface IRecourceTypeItem {
  id: number;
  name: string;
  materialCounts?: IMaterialCatalogCounts;
}

export interface IRecourceSubtypeItem {
  id: number;
  name: string;
  materialCounts?: IMaterialCatalogCounts;
}

export interface IRecourceItem {
  id: number;
  name: string;
  materialCounts?: IMaterialCatalogCounts;
  quantity?: number;
  deficit?: number;
}

export interface IRecourcesRepresintationProps extends IDataTestidProp {
  hidenIds?: number[];
  showMaterialStock?: boolean;
  // Показывать ли таблицу сущностей
  isShowEntity?: boolean;
  type?: 'default' | 'contrast';
  switchesType?: EnumEntityDeliveryItem[];
  hideEntityTypeSwitch?: boolean;
  disableEntityTypeSwitch?: boolean;
  selectedType?: string;
  selectedSubtype?: string;
  selectedTypeId?: number;
  selectedSubtypeId?: number;
}

export interface IRecourcesRepresintationEmit {
  (e: 'unmount-select', item: TRecourceEntity | null): void;
  (e: 'unmount-select-subtype', item: TRecourceSubype | null): void;
  (e: 'unmount-select-type', item: TRecourceType | null): void;
  (e: 'unmount-change-entity-type', type: EnumEntityDeliveryItem): void;
  (
    e: 'unmount-change-entity-subtype',
    subtype: InstansMaterial | InstansTypeInstrument
  ): void;
}

export interface IRecourcesTablesProps extends IDataTestidProp {
  type: EnumEntityDeliveryItem;
  showMaterialStock?: boolean;
  instance?: InstansMaterial | InstansTypeInstrument;
  isTypeLoading?: boolean;
  isSubtypeLoading?: boolean;
  isEntityLoading?: boolean;
  isTypePaginating?: boolean;
  isSubtypePaginating?: boolean;
  isEntityPaginating?: boolean;
  isTypeFetchError?: boolean;
  isSubtypeFetchError?: boolean;
  isEntityFetchError?: boolean;
  typeItems: IRecourceTypeItem[];
  subtypeItems: IRecourceSubtypeItem[];
  entityItems: IRecourceItem[];
  hidenIds?: number[];
  selectedTypeId?: number;
  selectedSubtypeId?: number;
  selectedEntityId?: number | null;
  // Показывать ли таблицу сущностей
  isShowEntity?: boolean;
}

export interface IRecourcesTablesEmit {
  (e: 'unmount-scroll', type: EnumRecourceTable, event: Event): void;
  (e: 'unmount-search', type: EnumRecourceTable, value: string): void;
  (e: 'unmount-select', type: EnumRecourceTable, id: number | null): void;
  (e: 'unmount-refresh', type: EnumRecourceTable): void;
}

export interface IRecourcesTableProps<T extends { id: number; name: string }>
  extends IDataTestidProp,
    ITableLoadProps {
  headerTitle: string;
  isFetchError?: boolean;
  showMaterialStock?: boolean;
  items: T[];
  type?: EnumEntityDeliveryItem;
  instance?: InstansMaterial | InstansTypeInstrument;
  hidenIds?: number[];
  searchString?: string;
  searchPlaceholder?: string;
  selectedId?: number | null;
}

export interface IRecourcesTableEmit<T extends { id: number }>
  extends ITableEmit,
    ITableRefreshEmit {
  (e: 'unmount-select', id: number | null): void;
  (e: 'unmount-doublt-click', item: T): void;
}
