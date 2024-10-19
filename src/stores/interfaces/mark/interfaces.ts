import { ProductionOperationType } from '@sep-erp-server/zod-shared';
import { ActionObjectTypes } from '@sep-erp-server/zod-shared';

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
    | ActionObjectTypes.product
    | ActionObjectTypes.cbed
    | ActionObjectTypes.detal;
}
