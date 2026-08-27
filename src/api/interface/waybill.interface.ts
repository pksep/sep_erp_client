import type { ModelWaybill } from '@pksep/zod-shared';

export interface IWaybillByStockOrderProduct {
  kol?: number;
  worker_id?: number;
}

export interface IWaybillByStockOrder extends ModelWaybill {
  count?: number;
  product?: IWaybillByStockOrderProduct[];
}
