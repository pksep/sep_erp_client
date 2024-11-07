import { IzdType } from '@sep-erp-server/zod-shared';

export type IEntityListItem = {
  id: number;
  quantity: number;
  type: IzdType.cbed | IzdType.product;
};
