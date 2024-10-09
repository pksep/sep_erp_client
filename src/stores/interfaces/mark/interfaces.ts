import { ProductionOperationType } from '@/utils/enums/common';

export interface IGetMarkForOperation {
  kolvo_create: number;
  kolvo_shipments: number;
  id: number;
  current: any;
  after: any;
  before: any;
  operation_id: number;
  tOperationId: number;
  entityName: string;
  tech_process: any;
  typeIzd: ProductionOperationType;
}
