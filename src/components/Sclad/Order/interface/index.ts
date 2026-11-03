import { StockOrderType } from '@pksep/zod-shared';
import type { IDataTestidProp } from '@/utils/types/types';

export interface IOrderTooltipProps extends IDataTestidProp {
  items: IOrderTooltip[];
  type: TOrderTypeTooltip;
  description?: string;
}

export interface IOrderTooltip {
  designation: string;
  name: string;
  quantity: number;
  note: string;
  typeLabel: string;
  edShortName?: string;
  sum: number;
}

export type TOrderTypeTooltip =
  | 'dilivery'
  | StockOrderType.ass
  | StockOrderType.metall;
