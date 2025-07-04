export interface IMetalloworkingScladTableItem {
  number: number;
  image: string;
  designation: string;
  name: string;
  orderByWarehouse: number;
  ordered: number;
  dateByUrgency: string;
  dateShipment: string;
  demand: number;
  minRemainingDeficit: number;
  countOnWarehouse: number;
  operations: number;
  readness: number;
}
