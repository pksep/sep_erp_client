import { ModelBuyer, ModelProduct } from '@sep-erp-server/zod-shared';

export interface IShortShipment {
  id: number;
  number_order: string;
  date_shipments: string;
  date_by_urgency: string;
  buyer?: Pick<ModelBuyer, 'name' | 'id'>;
  product?: Pick<ModelProduct, 'name' | 'id'>;
}
