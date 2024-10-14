import { AssembleStatus } from '@/utils/assembly/assembly.enum';
import { ParentType } from '@/utils/assembly/assembly.type';

export class GetAssembleByOperationPaginationDto {
  readonly page: number;
  readonly operationId: number | null = null;
  readonly searchString: string;
  readonly status: AssembleStatus;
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
