import { ParentType } from '@/utils/assembly/assembly.type';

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
