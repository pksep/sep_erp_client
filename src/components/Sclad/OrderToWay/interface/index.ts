import { ModelStockOrder } from '@sep-erp-server/zod-shared';

export interface IOrderToWayTableProps {
  materials: ModelStockOrder[];
}

export type TOrderToWayTableMaterial = 'assembly' | 'material';
export type TOrderToWayTableMaterialColor = 'blue' | 'purpure';

export interface IOrderToWayTableMaterial extends ModelStockOrder {
  isSelected: boolean;
  numberOrder: string;
  type: TOrderToWayTableMaterial;
  typeColor: TOrderToWayTableMaterialColor;
}
