import { ParentType } from '@sep-erp-server/zod-shared';

export class GetMetaloworkingComingDto {
  readonly page: number;
  readonly searchString: string;
  readonly parentData: {
    parentType: ParentType;
    parentId: number | null;
  };
}
