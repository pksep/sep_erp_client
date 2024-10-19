import { ProductionOperationType } from '@sep-erp-server/zod-shared';

export class GetMarkForModalDto {
  id: number;
  typeIzd: ProductionOperationType;
  operationId: number;
}
