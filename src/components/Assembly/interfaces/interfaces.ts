import {
  ActionEntityTypes,
  AssembleStatus,
  ModelAssemble
} from '@sep-erp-server/zod-shared';

import type { IDataTestidProp } from '@/utils/types/types';
import { IYModal, IYModalEmit } from '@/UI/interfaces/interfaces';

export interface IComplectationTableProps extends IDataTestidProp {
  entity: any;
  techProcessId?: number;
  entityType?: ActionEntityTypes;
}

export interface IModalOperationPathProps extends IDataTestidProp, IYModal {
  assembleId?: number | null;
}

export interface IModalOperationPathEmit extends IYModalEmit {
  (e: 'unmount-save', assemble: ModelAssemble): void;
}

export interface ITableOperationProps extends IDataTestidProp {
  parentData?: {
    parentType: string | null;
    parentId: number | null;
  };
  isAssembly?: boolean;
  selectStatusOperation: AssembleStatus;
  // starting_print: boolean;
  operationId: number;
  operationName: string;
}

export interface ITableOperationBodyProps extends IDataTestidProp {
  operationId: number;
  operationName: string;
  setResponsibleUsers?: boolean;
}

export interface IAssemblyKitByParent extends IDataTestidProp {
  entityId: number;
  entityType: ActionEntityTypes;
}
