import {
  IOrderTooltip,
  TOrderTypeTooltip
} from '@/components/Sclad/Order/interface';
import { ITableLoadProps, ITableProps } from '@/UI/interfaces/interfaces';
import { IDataTestidProp } from '@/utils/types/types';
import { ModelDeliveries, StockOrderType } from '@pksep/zod-shared';

export interface IOrderToWayTableProps
  extends ITableProps,
    IDataTestidProp,
    ITableLoadProps {
  items: IOrderToWayTableOrder[];
}

export interface IOrderToWayTableEmit {
  (e: 'unmount-scroll', event: Event): void;
  (e: 'unmount-select', ids: number[]): void;
  (e: 'unmount-search', value: string): void;
}
export type TOrderToWayTableOrderColor = 'blue' | 'violet' | 'green';

export interface IOrderToWayTableOrder {
  id: number;
  isSelected: boolean;
  numberOrder: string;
  numberBill?: string;
  companyId?: number;
  delivery?: ModelDeliveries;
  type?: StockOrderType | 'delivery';
  typeColor?: TOrderToWayTableOrderColor;
  tooltips: IOrderTooltip[];
  tooltipType: TOrderTypeTooltip;
  tooltipTotalSum?: number;
  dateOrder?: string;
  name: string;
  sum: string;
  createdAt: string;
}
