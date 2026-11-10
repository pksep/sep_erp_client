import type useTaskByUserTable from '../extensions/use-task-by-user-table';
import type { IProductionScheduleWarning } from '@/components/ProductionTask/interface/production-schedule-warning';
import {
  IGetByUser,
  IOperationReadiness,
  ModelOperation,
  ModelUser,
  WorkStartCalcTypeFilter
} from '@pksep/zod-shared';

export interface ITaskByUserTableOptions {
  filters: {
    boardTasksOnly?: boolean;
    endDate?: string | null;
    readyStartDate?: string | null;
    readyEndDate?: string | null;
    queryReadyStartDateKey: string;
    queryReadyEndDateKey: string;
    q?: string;
    queryEndDateKey: string;
    querySearchKey: string;
    queryStartDateKey: string;
    startDate?: string | null;
    workStartCalcTypeFilter?: WorkStartCalcTypeFilter[];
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

export type TaskByUserOperation = ModelOperation &
  IOperationReadiness & {
    countCreated?: number;
    fullName?: string;
    isCorrectDate?: boolean;
    startTime?: string;
  };

export type TaskByUserPosition = IGetByUser & {
  scheduleWarning?: IProductionScheduleWarning | null;
  assignmentId?: number | null;
  productionPositionQuantity?: number;
  calculatedStartTimeDelay?: number | null;
  isManualStartTime?: boolean;
  isOrderedByStockOrder?: boolean;
  operationPosId?: number;
  operationPositionId?: number;
  productionDelay?: number | null;
  productionOperationPositionId?: number;
  productionTaskCreatedAt?: Date;
  productionTaskDescription?: string;
  shipment?: { date_shipments?: Date };
  shipment_id?: number;
  startTimeDelay?: number | null;
  techProcess?: {
    operations?: ModelOperation[];
  };
  workStartCalcType?: string;
};

/** Публичные действия и состояние основной таблицы пользователя. */
export type TaskByUserTable = ReturnType<typeof useTaskByUserTable>;
