import { EntityTypes } from '@sep-erp-server/zod-shared';

export class GetRevisionHistoryDto {
  readonly page: number;
  readonly searchString: string;
  readonly entityType?: EntityTypes;
}
