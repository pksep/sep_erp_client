import { DateRangeType } from '@sep-erp-server/zod-shared';

export class GetResultWorkDto {
  page: number;
  responsibleUserId?: number;
  dateRange: DateRangeType | null = null;
}
