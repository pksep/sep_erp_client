import { OrderToWayProviderEnum } from '@/components/Sclad/OrderToWay/enum';
import {
  ModelCbed,
  ModelDetal,
  ModelProduct,
  ModelStockOrder
} from '@sep-erp-server/zod-shared';

export interface IOrderToWayTableProps {
  orders: ModelStockOrder[];
}

export interface IOrderToWayTableEmit {
  (e: 'unmount-scroll', event: Event): void;
  (e: 'unmount-select', ids: number[]): void;
  (e: 'unmount-search', value: string): void;
}

export type TOrderToWayTableMaterial = OrderToWayProviderEnum;
export type TOrderToWayTableMaterialColor = 'blue' | 'violet' | 'green';

export interface IOrderToWayTableMaterial extends ModelStockOrder {
  isSelected: boolean;
  numberOrder: string;
  type: TOrderToWayTableMaterial;
  typeColor: TOrderToWayTableMaterialColor;
  name: string;
  sum: string;
  item: TOrderToWayTooltip | null;
}

export type TOrderToWayTooltip =
  | Pick<
      ModelDetal,
      'designation' | 'id' | 'name' | 'shipments_kolvo' | 'description'
    >
  | Pick<
      ModelProduct,
      'designation' | 'id' | 'name' | 'shipments_kolvo' | 'description'
    >
  | Pick<
      ModelCbed,
      'designation' | 'id' | 'name' | 'shipments_kolvo' | 'description'
    >;

export interface IOrderToWayTooltipProps {
  item: TOrderToWayTooltip | null;
}
