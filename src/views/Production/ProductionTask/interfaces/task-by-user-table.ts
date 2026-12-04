import type useTaskByUserTable from '../extensions/use-task-by-user-table';
import type {
  ResourceQueueRef,
  ResourceQueueTableRow
} from '@/api/interface/resource-queue-snapshot';
import type { IExecutiveAdditionalRow } from '@/components/ProductionTask/interface/executive-display-rows';
import {
  IGetByUser,
  HolidayConfig,
  IOperationReadiness,
  ModelOperation,
  ModelUser,
  WorkStartCalcTypeFilter
} from '@pksep/zod-shared';

export interface ITaskByUserTableOptions {
  /** График исполнителя, уже используемый для дат задач досок. */
  getQueueCalendar?: () => HolidayConfig;
  /** Задачи, доступные пользователю при текущих фильтрах общей таблицы. */
  getAdditionalQueueRows?: () => IExecutiveAdditionalRow[];
  getQueueOrder?: () => readonly ResourceQueueRef[] | null | undefined;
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
  /** Первая нарушенная операция/доля среди всех страниц текущей выборки. */
  /** Результат проверки приходит только с первой страницей; остальные её не повторяют. */
  queueViolation?: ResourceQueueRef | null;
  /** Нарушения из ответа сервера в порядке таблицы; только первая страница. */
  queueViolations?: ResourceQueueRef[];
  /** Даты всех отфильтрованных строк ПЗ в порядке таблицы, только с первой страницей. */
  queueRows?: ResourceQueueTableRow[];
  /** Общий график исполнителя передаётся один раз вместе со снимком. */
  queueCalendar?: HolidayConfig;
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
