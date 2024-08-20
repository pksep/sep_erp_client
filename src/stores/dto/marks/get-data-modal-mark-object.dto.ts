import { ProductionOperationType } from '@/utils/enum';

export class GetMarkForModalDto {
  id: number;
  typeIzd: ProductionOperationType;
  tOperationId: number;
}
