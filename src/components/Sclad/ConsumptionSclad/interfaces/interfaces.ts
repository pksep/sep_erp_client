import { EntityTypes } from '@sep-erp-server/zod-shared';

export interface IModalExpendituresComplect {
  parentId: number;
  parentType: EntityTypes;
  parentQuantity: number;
}
