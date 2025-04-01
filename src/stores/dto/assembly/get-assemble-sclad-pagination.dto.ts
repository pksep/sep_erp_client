import { ParentType } from '@sep-erp-server/zod-shared';

export class GetAssembleScladPaginationDto {
  readonly page: number;
  readonly searchString: string;
  readonly cbedIds: number[];
  shipmentId?: number;
  readonly productIds: number[];
  readonly parentData: {
    parentType: ParentType;
    parentId: number | null;
  } = {
    parentType: null,
    parentId: null
  };
}
