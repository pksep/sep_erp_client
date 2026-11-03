import type { StockOrderType } from '@pksep/zod-shared';

export interface ITaskByUserPageProps {
  automaticEndDate?: string | null;
  automaticStartDate?: string | null;
  endDate?: string | null;
  readyStartDate?: string | null;
  readyEndDate?: string | null;
  automaticReadyStartDate?: string | null;
  automaticReadyEndDate?: string | null;
  operationsReadyStartDate?: string | null;
  operationsReadyEndDate?: string | null;
  operationsEndDate?: string | null;
  operationsStartDate?: string | null;
  q?: string;
  qAutomatic?: string;
  qOperations?: string;
  startDate?: string | null;
  taskId: string | null;
  userId: string | null;
}

export interface ITaskByEquipmentPageProps {
  automaticEndDate?: string | null;
  automaticStartDate?: string | null;
  endDate?: string | null;
  readyStartDate?: string | null;
  readyEndDate?: string | null;
  automaticReadyStartDate?: string | null;
  automaticReadyEndDate?: string | null;
  operationsReadyStartDate?: string | null;
  operationsReadyEndDate?: string | null;
  equipmentId: string | null;
  operationsEndDate?: string | null;
  operationsStartDate?: string | null;
  q?: string;
  qAutomatic?: string;
  qOperations?: string;
  startDate?: string | null;
  taskId: string | null;
}

export interface ITaskByOperationPageProps {
  productionOperationType?: StockOrderType;
  tOperationId?: string;
  productionTaskIds?: string | string[];
  equipmentIdsFilter?: string;
  startDate?: string | null;
  endDate?: string | null;
  readyStartDate?: string | null;
  readyEndDate?: string | null;
}
