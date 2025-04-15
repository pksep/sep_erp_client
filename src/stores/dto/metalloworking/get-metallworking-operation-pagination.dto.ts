import { MetalloworkingStatus } from '@sep-erp-server/zod-shared';
import { ParentType } from '@/stores/interfaces/metallworking/parent-type.interface';

export class GetMetaloworkingByOperationPaginationDto {
  readonly page: number;
  readonly operationId: number | null = null;
  readonly searchString: string;
  readonly shipmentId?: number;
  readonly parentData: {
    parentType: ParentType;
    parentId: number | null;
  };
  readonly detalIds: number[];
  readonly status: MetalloworkingStatus;
}
