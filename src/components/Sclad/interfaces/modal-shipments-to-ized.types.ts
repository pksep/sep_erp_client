import type {
  OrdersSummaryByEntityResponseZodType,
  OrdersSummaryByEntityRowZodType
} from '@pksep/zod-shared';

export type TModalShipmentsToIzedLazyTable =
  | 'demand'
  | 'shipments'
  | 'stockOrders';

export type TSortableItem = Record<string, unknown>;

export type TOrdersSummaryByEntityResponse =
  OrdersSummaryByEntityResponseZodType;

export type TOrdersSummaryByEntityRow = OrdersSummaryByEntityRowZodType;

export type TOrdersSummaryTableRowMeta = {
  positionNumberRowspan: number;
  isPositionNumberGroupStart: boolean;
  isPositionNumberZeroDeficitGroup: boolean;
  visualPositionNumber: number;
  productionTaskRowspan: number;
  isProductionTaskGroupStart: boolean;
  isProductionTaskZeroDeficitGroup: boolean;
  totalQuantityByProductionTask: number;
  shipmentRowspan: number;
  isShipmentGroupStart: boolean;
  isShipmentZeroDeficitGroup: boolean;
  totalQuantityByShipment: number;
  totalShipmentNeed: number;
  stockOrderRowspan: number;
  isStockOrderGroupStart: boolean;
  isStockOrderZeroDeficitGroup: boolean;
  totalQuantityByStockOrder: number;
  totalStockOrderNeed: number;
  deficitRowspan: number;
  isDeficitGroupStart: boolean;
  isDeficitZeroDeficitGroup: boolean;
  totalDeficitWithPlannedIncoming: number;
  totalDeficit: number;
};

export type TOrdersSummaryTableRow = TOrdersSummaryByEntityRow &
  TOrdersSummaryTableRowMeta;

export type TOrdersSummaryTotals = Omit<TOrdersSummaryByEntityResponse, 'rows'>;
