import { IzdType } from '@/components/BaseDetal/interfaces/interfaces';

export type IEntityListItem = {
  id: number;
  quantity: number;
  type: IzdType.cbed | IzdType.product;
};
