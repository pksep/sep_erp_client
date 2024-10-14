import { ParentType } from '@/utils/assembly/assembly.type';

export class GetMetaloworkingComingDto {
  readonly page: number;
  readonly searchString: string;
  readonly parentData: {
    parentType: ParentType;
    parentId: number | null;
  };
}
