import { ActionEntityTypes, AssembleStatus } from '@sep-erp-server/zod-shared';

export interface IComplectationTableProps {
  izdel: any;
}

export interface IModalOperationPathProps {
  assembleId: number;
}
export interface ITableOperationProps {
  parentData?: {
    parentType: string | null;
    parentId: number | null;
  };
  isAssembly?: boolean;
  selectStatusOperation: AssembleStatus;
  starting_print: boolean;
  type_operation_id: string;
}

export interface ITableOperationBodyProps {
  type_operation_id: string;
  name_operaiton: string;
  setResponsibleUsers?: boolean;
}

export interface IAssemblyKitByParent {
  entityId: number;
  entityType: ActionEntityTypes;
}
