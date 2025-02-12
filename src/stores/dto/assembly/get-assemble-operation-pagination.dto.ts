import { AssembleStatus, ParentType } from '@sep-erp-server/zod-shared';

export class GetAssembleByOperationPaginationDto {
  readonly page: number;
  readonly operationId: number | null = null;
  readonly searchString: string;
  readonly status: AssembleStatus;
  readonly cbedIds: number[];
  readonly shipmentId?: number;
  readonly productIds: number[];
  readonly parentData: {
    parentType: ParentType;
    parentId: number | null;
  } = {
    parentType: null,
    parentId: null
  };
}
