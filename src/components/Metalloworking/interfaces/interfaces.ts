import {
  DetalWorkpieceCharacteristics,
  MetalloworkingStatus,
  ModelDetal,
  ModelDocuments
} from '@sep-erp-server/zod-shared';
import type { IDataTestidProp } from '@/utils/types/types';
import { ITableEmit, ITableProps } from '@/UI/interfaces/interfaces';

export interface IModalOperationPathMetaloworkingProps extends IDataTestidProp {
  metaloworkingId: number;
  detal?: ModelDetal;
}

export interface ITableOperationProps extends IDataTestidProp {
  parentData?: {
    parentType: string | null;
    parentId: number | null;
  };
  selectStatusOperation?: MetalloworkingStatus;
  starting_print?: boolean;
  type_operation_id: string;
  name_operaiton: string;
  filterByIds?: number[];
}

export interface ITableZagProps extends IDataTestidProp {
  characteristics: any;
}

export interface ITableOperationBodyProps extends IDataTestidProp {
  type_operation_id: string;
  name_operaiton?: string;
  filterByIds?: number[];
  setResponsibleUsers?: boolean;
}

export interface IMetalloworkingTableItem {
  number: number;
  image: string;
  designation: string;
  name: string;
  orderedByProduction: number;
  ordered: number;
  dateByUrgency: string;
  dateShipment: string;
  workpieceParameters: DetalWorkpieceCharacteristics;
  material: string;
  readness: number;
  operations: number;
  timeToProduction: string;
  waste: number;
}

export interface IMetalloworkingExtensionTableItem
  extends Omit<IMetalloworkingTableItem, 'number'> {
  id: number;
  attention: boolean;
  discontinued: boolean;
  entityId: number;
  description: string;
  documents: ModelDocuments[];
}

export interface IMetalloworkingTableItemWithActions
  extends IMetalloworkingExtensionTableItem {
  isSelected: boolean;
  popovers: { value: string; function: () => void }[];
}

export interface IMetalloworkingTableProps
  extends ITableProps<keyof IMetalloworkingTableItem>,
    IDataTestidProp {
  items: IMetalloworkingExtensionTableItem[];
}

export interface IMetalloworkingTableEmit extends ITableEmit {
  (e: 'unmount-select', ids: number[]): void;
  (e: 'unmount-update', detalId: number): void;
}
