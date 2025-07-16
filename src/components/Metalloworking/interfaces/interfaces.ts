import {
  MetalloworkingStatus,
  StatusScladWorking
} from '@sep-erp-server/zod-shared';
import type { IDataTestidProp } from '@/utils/types/types';
import {
  ITableEmit,
  ITableItemPopover,
  ITableItemSelected,
  ITableSelectEmit
} from '@/UI/interfaces/interfaces';

export interface IModalOperationPathMetaloworkingProps extends IDataTestidProp {
  metaloworkingId: number;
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

export interface IMetalloworkingTableOperationItem {
  id: number;
  image: string;
  designation: string;
  name: string;
  count: number;
  dateUrgency: string;
  dateShipment: string;
  parametrs: any;
  workpiece: string;
  operations: number;
  prevOperation?: string;
  status: StatusScladWorking;
  complited: number;
  remaining: number;
  standartTime: number | string;
  dataExecution: string;
  executer: string;
  worked: number;
  nextOperation?: string;
}

export interface IMetalloworkingTableOperationItemWithAction
  extends IMetalloworkingTableOperationItem,
    ITableItemSelected,
    ITableItemPopover {}

export interface IMetalloworkinTableOperationProps {
  items: IMetalloworkingTableOperationItem[];
}

export interface IMetalloworkinTableOperationEmit
  extends ITableEmit,
    ITableSelectEmit {}
