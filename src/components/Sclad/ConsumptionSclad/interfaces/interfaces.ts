import { EntityTypes } from '@sep-erp-server/zod-shared';
import type { IDataTestidProp } from '@/utils/types/types';

export interface IModalExpendituresComplect extends IDataTestidProp {
    parentId: number;
    parentType: EntityTypes;
    parentQuantity: number;
}
