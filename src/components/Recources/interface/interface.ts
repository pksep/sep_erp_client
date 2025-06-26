import { EnumRecourceTable } from '@/components/Recources/enum/enum';
import { ITableEmit } from '@/UI/interfaces/interfaces';
import { RecourcesEntityEnum } from '@/utils/enums';
import {
  InstansMaterial,
  InstansTypeInstrument,
  ModelEquipmentType,
  ModelPInstrument,
  ModelPInventary,
  ModelTypeMaterial
} from '@sep-erp-server/zod-shared';

export type IRecourceType =
  | ModelEquipmentType
  | ModelPInstrument
  | ModelTypeMaterial
  | ModelPInventary;

export interface IRecourceTypeItem {
  id: number;
  name: string;
}

export interface IRecourceSubtypeItem {
  id: number;
  name: string;
}

export interface IRecourceItem {
  id: number;
  name: string;
}

export interface IRecourcesRepresintationEmit {
  (e: 'unmount-select', item: IRecourceType | null): void;
}

export interface IRecourcesTablesProps {
  type: RecourcesEntityEnum;
  instance?: InstansMaterial | InstansTypeInstrument;
  typeItems: IRecourceTypeItem[];
  subtypeItems: IRecourceSubtypeItem[];
  entityItems: IRecourceItem[];
}

export interface IRecourcesTablesEmit {
  (e: 'unmount-scroll', type: EnumRecourceTable, event: Event): void;
  (e: 'unmount-search', type: EnumRecourceTable, value: string): void;
  (e: 'unmount-select', type: EnumRecourceTable, id: number | null): void;
}

export interface IRecourcesTableProps<T extends { id: number; name: string }> {
  headerTitle: string;
  items: T[];
  type?: RecourcesEntityEnum;
  instance?: InstansMaterial | InstansTypeInstrument;
  searchString?: string;
}

export interface IRecourcesTableEmit extends ITableEmit {
  (e: 'unmount-select', id: number | null): void;
}
