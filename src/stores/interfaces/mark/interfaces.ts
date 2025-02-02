import { ProductionOperationType } from '@sep-erp-server/zod-shared';
import { ActionEntityTypes } from '@sep-erp-server/zod-shared';

export interface IGetMarkForOperation {
  kolvo_create: number;
  kolvo_shipments: number;
  id: number;
  current: any;
  after: any;
  before: any;
  operation_id: number;
  entityDesignation: string;
  tOperationId: number;
  entityName: string;
  entityId: number;
  tech_process: any;
  typeIzd: ProductionOperationType;
  entityType:
    | ActionEntityTypes.product
    | ActionEntityTypes.cbed
    | ActionEntityTypes.detal;
}
