import type { EntityTypes, ModelProductionTask } from '@pksep/zod-shared';

export interface IProductionTaskByEntity extends ModelProductionTask {
  deficitByTask?: number;
  needsByProductionTask?: number;
  parentEntityId?: number;
  parentEntityType?: EntityTypes;
  parentDesignation?: string | null;
  parentName?: string | null;
  parentAvatar?: string | null;
  quantity: number;
  plan_ready_time: Date | string | null;
}
