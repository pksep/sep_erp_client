import { ParentType } from '@sep-erp-server/zod-shared';

export class GetAssembleByRelativeDto {
  readonly parentData?: {
    parentType: ParentType;
    parentId: number | null;
  } = {
    parentType: null,
    parentId: null
  };
  readonly cbedIds?: number[];
  readonly productIds?: number[];
}
