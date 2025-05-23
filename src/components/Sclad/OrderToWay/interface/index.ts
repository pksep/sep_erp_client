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

export type TOrderToWayTableOrder = OrderToWayProviderEnum;
export type TOrderToWayTableOrderColor = 'blue' | 'violet' | 'green';

export interface IOrderToWayTableOrder extends ModelStockOrder {
  isSelected: boolean;
  numberOrder: string;
  type: TOrderToWayTableOrder;
  typeColor: TOrderToWayTableOrderColor;
  name: string;
  sum: string;
  item: IOrderToWayTooltip | null;
}

export interface IOrderToWayTooltip
  extends Pick<
      ModelDetal,
      'designation' | 'id' | 'name' | 'shipments_kolvo' | 'description'
    >,
    Pick<
      ModelProduct,
      'designation' | 'id' | 'name' | 'shipments_kolvo' | 'description'
    >,
    Pick<
      ModelCbed,
      'designation' | 'id' | 'name' | 'shipments_kolvo' | 'description'
    > {
  count_shipments: number;
}

export interface IOrderToWayTooltipProps {
  item: IOrderToWayTooltip | null;
}
