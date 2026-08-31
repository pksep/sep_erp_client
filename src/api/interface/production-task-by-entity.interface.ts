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
  plan_ready_time: Date | string | null;
}

export interface IProductionTaskByEntityTree extends IProductionTaskByEntity {
  children: IProductionTaskByEntity[];
}
