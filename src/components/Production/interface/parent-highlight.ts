import type { IzdType } from '@pksep/zod-shared';

/** Каталожная позиция: тип отличает одноимённые id детали, сборки и изделия. */
export interface IProductionTaskHighlightEntity {
  entityId: number;
  entityType: `${IzdType}`;
}
