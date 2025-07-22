import {
  DetalWorkpieceCharacteristics,
  MetalloworkingStatus,
  ModelDetal,
  ModelDocuments
} from '@sep-erp-server/zod-shared';
import type { IDataTestidProp } from '@/utils/types/types';
import {
  ITableEmit,
  ITableItemPopover,
  ITableItemSelected,
  ITableProps,
  ITableSelectEmit
} from '@/UI/interfaces/interfaces';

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

export interface IShortOperationItem {
  id: number;
  name: string;
  total?: number;
  complited?: number;
}

export interface IMetalloworkingTableOperationItem {
  number: number;
  image: string;
  designation: string;
  name: string;
  count: number;
  dateUrgency: string;
  dateShipment: string;
  parametrs: DetalWorkpieceCharacteristics;
  workpiece: string;
  operations: number;
  prevOperation?: IShortOperationItem | null;
  status: string;
  complited: number;
  remaining: number;
  standartTime: number | string;
  dataExecution: string;
  executer: string;
  worked: number;
  nextOperation?: IShortOperationItem | null;
}

export interface IMetalloworkingTableOperationItemExtenasion
  extends Omit<IMetalloworkingTableOperationItem, 'number'> {
  id: number;
  detalId: number;
  shipmentId: number;
  currentId: number;
  currentTypeId: number;
  descriptions: string;
  attention: boolean;
  discontinued: boolean;
  documents: ModelDocuments[];
  statusBadgesType: 'blue' | 'orange' | 'green';
}

export interface IMetalloworkingTableOperationBodyProps {
  typeOperationId: number;
}

export interface IMetalloworkingTableOperationItemWithAction
  extends IMetalloworkingTableOperationItemExtenasion,
    ITableItemSelected,
    ITableItemPopover {}

export interface IMetalloworkinTableOperationProps
  extends ITableProps<keyof IMetalloworkingTableOperationItem> {
  items: IMetalloworkingTableOperationItemExtenasion[];
}

export interface IMetalloworkinTableOperationEmit
  extends ITableEmit,
    ITableSelectEmit {}
