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
