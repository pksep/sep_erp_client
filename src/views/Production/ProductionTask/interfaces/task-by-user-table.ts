import {
  IGetByUser,
  ModelOperation,
  ModelUser,
  WorkStartCalcTypeFilter
} from '@pksep/zod-shared';

export interface ITaskByUserTableOptions {
  filters: {
    endDate?: string | null;
    q?: string;
    queryEndDateKey: string;
    querySearchKey: string;
    queryStartDateKey: string;
    startDate?: string | null;
    workStartCalcTypeFilter: WorkStartCalcTypeFilter[];
  };
}

export interface ITaskByUserResponse {
  count?: number;
  positions?: TaskByUserPosition[];
  totalData?: {
    totalChildDeficit?: number;
    totalProductionTaskOrdered?: number;
    totalProductionTime?: number;
    totalRemaining?: number;
  };
  user?: ModelUser;
}

export type TaskByUserPosition = IGetByUser & {
  operationPosId?: number;
  operationPositionId?: number;
  productionOperationPositionId?: number;
  productionTaskCreatedAt?: Date;
  productionTaskDescription?: string;
  shipment?: { date_shipments?: Date };
  shipment_id?: number;
  techProcess?: {
    operations?: ModelOperation[];
  };
};
