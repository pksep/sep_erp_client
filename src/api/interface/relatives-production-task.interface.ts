import type { RelativesProductionTasksType } from '@pksep/zod-shared';

export type TRelativeProductionTaskEntity<TEntity> = TEntity & {
  totalNeedsByRelatives: number;
  totalDeficitByRelatives: number;
};

export interface IRelativesProductionTaskResponse<TEntity = unknown> {
  relativeEntity: TRelativeProductionTaskEntity<TEntity>;
  productionOperationPoses: RelativesProductionTasksType[];
}
