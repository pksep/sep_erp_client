import { EntityTypes } from '@sep-erp-server/zod-shared';

export class GetRemainsDto {
  page: number;
  searchString: string;
  entityId?: number;
  entityType: EntityTypes;
}
