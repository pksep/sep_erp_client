import type {
  EntityTypes,
  ProductionTaskByEntityZodType
} from '@pksep/zod-shared';

export interface IProductionTaskByEntity extends ProductionTaskByEntityZodType {
  deficitByTask?: number;
  needsByProductionTask?: number;
  parentEntityId?: number;
  parentEntityType?: EntityTypes;
  parentDesignation?: string | null;
  parentName?: string | null;
  parentAvatar?: string | null;
  parentStockQuantity?: number;
  parentAssembledQuantity?: number;
  quantity: number;
  countCreated: number;
  plan_ready_time: Date | string | null;
  /** Поле расширенного API; optional для совместимости с опубликованным zod-shared. */
  last_operation_plan_ready_time?: Date | string | null;
  /** Фактически выполнены все операции текущей сущности в ПЗ. */
  isReady?: boolean;
}
