import { ProductionOperationType } from '@/utils/enums/common';

export class GetMarkForModalDto {
  id: number;
  typeIzd: ProductionOperationType;
  operationId: number;
}
