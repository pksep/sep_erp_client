import type { IPaginationReturnData, ModelShipments } from '@pksep/zod-shared';

export interface IShipmentProductionTotals {
  metaloworkingTime: number;
  assembleTime: number;
  totalTime: number;
}

export interface IShipmentPagination
  extends IPaginationReturnData<ModelShipments> {
  resultProductionTime: IShipmentProductionTotals;
}
