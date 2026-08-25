import type {
  TOrdersSummaryByEntityResponse,
  TOrdersSummaryByEntityRow
} from '@/api/interface/orders-summary-by-entity-response.type';

export type {
  TOrdersSummaryByEntityResponse,
  TOrdersSummaryByEntityRow
} from '@/api/interface/orders-summary-by-entity-response.type';

export type TModalShipmentsToIzedLazyTable =
  | 'demand'
  | 'shipments'
  | 'stockOrders';

export type TSortableItem = Record<string, unknown>;

export type TOrdersSummaryTableRowMeta = {
  positionRowspan: number;
  isPositionGroupStart: boolean;
  isPositionZeroDeficitGroup: boolean;
  productionTaskRowspan: number;
  isProductionTaskGroupStart: boolean;
  isProductionTaskZeroDeficitGroup: boolean;
  totalQuantityByProductionTask: number;
  firstPlanReadyDate: TOrdersSummaryByEntityRow['planReadyDate'];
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
  totalPlannedIncomingFinal: number;
  plannedIncomingRowspan: number;
  isPlannedIncomingGroupStart: boolean;
};

export type TOrdersSummaryTableRow = TOrdersSummaryByEntityRow &
  TOrdersSummaryTableRowMeta;

export type TOrdersSummaryTotals = Omit<TOrdersSummaryByEntityResponse, 'rows'>;
