import type { EntityTypes } from '@pksep/zod-shared';
import type { IProductionTaskByEntity } from '@/api/interface/production-task-by-entity.interface';

export interface IOperationPathTasksProps {
  entityId: number;
  entityType: EntityTypes;
  warehouseQuantity: number;
  productionTaskId?: number | null;
}

export interface IOperationPathTasksEmit {
  (event: 'unmount-select', task: IProductionTaskByEntity | null): void;
  (event: 'unmount-refresh'): void;
}

export interface IOperationPathTasksState {
  tasks: IProductionTaskByEntity[];
  loading: boolean;
  error: boolean;
  reordering: boolean;
  draggedId: number | null;
  menuId: number | null;
  modalId: number | null;
  splitEntityId: number | null;
  requestVersion: number;
}

/** Общий контекст выбранного ПЗ в обоих видах производственного пути. */
export interface IOperationPathTaskContext {
  selectedProductionTaskId: number | null;
  selectedProductionTaskQuantity: number | null;
  entityRequestVersion: number;
}
