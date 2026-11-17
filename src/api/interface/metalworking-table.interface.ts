import type {
  ModelProductionOperationPos,
  ModelMetaloworking,
  ModelTechProcess
} from '@pksep/zod-shared';

/** Поля, которыми сервер дополняет строку производственного плана МО. */
export type TMetalworkingPlanRow = ModelMetaloworking & {
  startTime?: string | Date | null;
  workStartReadinessDelay?: number | null;
  calculatedStartTimeDelay?: number | null;
  calculateNeedsTime: string;
  calculatedCreateTime: string;
  precentCreated: string;
  production_operation_pos?: ModelProductionOperationPos[];
  tech_process?: ModelTechProcess;
  isOrderedByStockOrder?: boolean;
  productionDelay?: number | null;
};
