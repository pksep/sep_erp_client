import {
  IPaginationReturnData,
  ITotalTimeForOnlineBoard,
  IGetDeficitsDetalByProductionTask,
  IzdType,
  ModelAssemble,
  ModelMetaloworking
} from '@pksep/zod-shared';
import { GetProductionTaskByOperationDtoZodType } from '@pksep/zod-shared/dist/production-tasks/dto/get-production-task-by-operation.dto';

export type IOnlineBoardResponse = IPaginationReturnData<
  ModelMetaloworking | ModelAssemble
> & {
  complect: number[];
  resultTime: ITotalTimeForOnlineBoard;
};

export type IOnlineBoardProductionMOResponse =
  IPaginationReturnData<IGetDeficitsDetalByProductionTask> & {
    complect: number[];
    time: ITotalTimeForOnlineBoard;
  };

export type IGetProductionTaskByOperationPayload =
  GetProductionTaskByOperationDtoZodType & {
    page?: number;
  };

export interface IResponseTaskByOperation {
  createTime: number;
  equipment: {
    id: number;
    name: string;
  };
  id: number;
  mainTime: number;
  name: string;
  ordered: number;
  orderedByTask: 0;
  prevcalculatedCreateTime: string;
  productionTaskId: number;
  startTime: string;
  techProcessIds: number;
  type: IzdType;
  user: {
    id: number;
    login: string;
  };
}

export interface IMaterialMeasurementCoefficientRestrictionsInfo {
  materialId: number;
  hasRemains: boolean;
  hasOrders: boolean;
  hasParentsInProduction: boolean;
  canChangeMeasurementCoefficient: boolean;
}

export interface IMaterialAlias {
  id: number;
  material_id: number;
  alias: string;
  default: boolean;
  createdAt?: string;
  updatedAt?: string;
}
