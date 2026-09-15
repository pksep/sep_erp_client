import {
  IOrderTooltip,
  TOrderTypeTooltip
} from '@/components/Sclad/Order/interface';
import {
  ITableLoadProps,
  ITableProps,
  ITableRefreshEmit
} from '@/UI/interfaces/interfaces';
import { IDataTestidProp } from '@/utils/types/types';
import { StockOrderType } from '@pksep/zod-shared';

export interface IOrderToWayTableProps
  extends ITableProps,
    IDataTestidProp,
    ITableLoadProps {
  items: IOrderToWayTableOrder[];
  selectedColumns?: ReadonlySet<string>;
  isErrorFetch?: boolean;
}

export interface IOrderToWayTableEmit extends ITableRefreshEmit {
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
