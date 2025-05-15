import { IDataBaseEntity } from '@/utils/types/types';
import {
    ModelAssemble,
    ModelEquipment,
    ModelMarks,
    ModelMetaloworking,
    ModelOperation,
    ModelUser,
    ProductionOperationType
} from '@sep-erp-server/zod-shared';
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

export interface IMarkResult extends IDataBaseEntity, ModelMarks {
    assemble?: Pick<ModelAssemble, 'id' | 'number_order'>;
    metalloworking?: Pick<ModelMetaloworking, 'id' | 'number_order'>;
    operation?: Pick<ModelOperation, 'id' | 'description' | 'full_name'>;
    user?: Pick<ModelUser, 'id' | 'tabel' | 'login'>;
    entity?: Pick<ModelEquipment, 'id' | 'name' | 'description'> & {
        ava: {
            path: string;
            alt: string;
        };
    };
    entityType?: ActionEntityTypes;
}
