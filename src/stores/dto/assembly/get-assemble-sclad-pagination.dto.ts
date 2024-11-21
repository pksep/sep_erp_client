import { ParentType } from '@sep-erp-server/zod-shared';

export class GetAssembleScladPaginationDto {
  readonly page: number;
  readonly searchString: string;
  readonly cbedIds: number[];
  readonly productIds: number[];
  readonly parentData: {
    parentType: ParentType;
    parentId: number | null;
  } = {
    parentType: null,
    parentId: null
  };
}
