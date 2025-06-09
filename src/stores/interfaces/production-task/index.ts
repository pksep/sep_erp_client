import { StatusProductionTaskEnum } from '@sep-erp-server/zod-shared';

export interface IUpdateStatusProductionTaskData {
  productionTaskId: number;
  status: StatusProductionTaskEnum;
}

interface IOperationPosition {
  id: number;
  tOperationId: number;
  employeeIds: number[];
}

export interface IProductionTaskPositions {
  quantity: number;
  id: number;
  idx: number;
  operationPositions: IOperationPosition[];
}

export interface IFiltersByUserProductionTask {
  filterIt: boolean;
  userId: number;
  productionTaskIds: number[];
}

export interface IGetOperarationListResponse {
  tOperationId: number;
  tOperationName: string;
  count: number;
}
