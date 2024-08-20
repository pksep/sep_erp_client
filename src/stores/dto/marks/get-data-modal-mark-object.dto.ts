import { MarkTypeIzdEnum } from '@/utils/enum';

export class GetMarkForModalDto {
  id: number;
  typeIzd: MarkTypeIzdEnum;
  tOperationId: number;
}
