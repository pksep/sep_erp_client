/** Транспортный ответ /production-recalculation/status, без данных заданий. */
export interface IProductionRecalculationStatus {
  pending: boolean;
  revision: string;
  lastActivityAt: number;
  checkedAt: number;
}
