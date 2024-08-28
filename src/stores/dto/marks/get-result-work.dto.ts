import { DateRangeType } from '@/utils/interfaces/interfaces';

export class GetResultWorkDto {
  page: number;
  responsibleUserId?: number;
  dateRange: DateRangeType | null = null;
}
