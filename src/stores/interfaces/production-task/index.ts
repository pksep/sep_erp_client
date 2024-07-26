import {
  StatusProductionTask,
  WorkingType
} from '@/stores/enums/production-task';
import { IDescriptionFilters } from '@/views/Production/ProductionTask/CreateProductionTask/interfaces/interface';
import { OrderTypeEnum } from '@/views/Production/ProductionTask/enums/enum';

export interface IUpdateStatusProductionTaskData {
  productionTaskId: number;
  status: StatusProductionTask;
}

export interface IUpdateProductionTaskData {
  productionTaskId: number;
  production_operation_pos: IProductionTaskPositions[];
}

interface IOperationPosition {
  id: number;
  tOperationId: number;
  employeeIds: number[];
}

export interface IProductionTaskPositions {
  quantity: number;
  id: number;
  operationPositions: IOperationPosition[];
}

export interface ICreateProductionTaskData {
  readonly dueDate: Date;
  readonly typeWork: WorkingType;
  readonly details_filters: IDescriptionFilters;
  readonly productionOperationPos: IProductionTaskPositions[];
}
export interface IGetProductionTaskPafination {
  page: number;
  status?: StatusProductionTask;
}

export interface IGetTaskByUser {
  taskId: number;
  userId: number;
}

interface IFiltersByParents {
  productIds: number[];
  cbedIds: number[];
  detalIds: number[];
}

interface IFiltersByByOrder {
  orderId: number | number[];
  customer: OrderTypeEnum;
}

export interface IFiltersByUserProductionTask {
  filterIt: boolean;
  userId: number;
  productionTaskIds: number[];
}

export interface IOnlineBoardData {
  workingType: WorkingType;
  typeOperationId: number;
  employeId: number;
  searchStr: string;
  byParents?: IFiltersByParents;
  byOrder?: IFiltersByByOrder;
  userByProductioinTask?: IFiltersByUserProductionTask;
}

export interface IPlanProductionTaskData {
  workingType: WorkingType;
  onlyDeficit?: boolean;
  searchStr?: string;
  byParents?: IFiltersByParents;
  byOrder?: IFiltersByByOrder;
}

export interface IUpdateMarks {
  productionTaskId: number;
  employeePositions: any[];
}
