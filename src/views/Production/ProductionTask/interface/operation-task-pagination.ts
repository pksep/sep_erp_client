import type { IGetByOperation } from '@pksep/zod-shared';
import type { IExecutiveTableItemNew } from '@/components/ProductionTask/interface';
import type { ResourceQueueRef } from '@/api/interface/resource-queue-snapshot';
import type { IProductionTaskOperationResponse } from '@/api/interface/production-task-operation-response';

export interface IOperationTaskPaginationState {
  data: IProductionTaskOperationResponse;
  positions: IExecutiveTableItemNew[];
  page: number;
  itemsCount: number;
  isLoading: boolean;
  isPaginating: boolean;
  isScrolling: boolean;
}

export interface IOperationTaskPaginationOptions {
  state: IOperationTaskPaginationState;
  getPage: (page: number) => Promise<IProductionTaskOperationResponse>;
  mapPosition: (position: IGetByOperation) => IExecutiveTableItemNew;
  setTotalTime: () => void;
  isNavigating: () => boolean;
  getContext: () => string;
}

export interface IOperationTaskPagination {
  reload: (preservePosition?: boolean) => Promise<void>;
  loadTarget: () => Promise<ResourceQueueRef | null>;
  callPagination: (event: Event) => Promise<void>;
}
