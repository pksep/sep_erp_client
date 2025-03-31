import { ActionEntityTypes, AssembleStatus } from '@sep-erp-server/zod-shared';

import type { IDataTestidProp } from '@/utils/types/types';

export interface IComplectationTableProps extends IDataTestidProp {
  izdel: any;
}

export interface IModalOperationPathProps extends IDataTestidProp {
  assembleId: number;
}
export interface ITableOperationProps extends IDataTestidProp {
  parentData?: {
    parentType: string | null;
    parentId: number | null;
  };
  isAssembly?: boolean;
  selectStatusOperation: AssembleStatus;
  starting_print: boolean;
  type_operation_id: string;
}

export interface ITableOperationBodyProps extends IDataTestidProp {
  type_operation_id: string;
  name_operaiton: string;
  setResponsibleUsers?: boolean;
}

export interface IAssemblyKitByParent extends IDataTestidProp {
  entityId: number;
  entityType: ActionEntityTypes;
}
