import {
  ITableEmit,
  ITableItemPopoverOption,
  ITableLoadProps,
  ITableProps,
  ITableRefreshEmit
} from '@/UI/interfaces/interfaces';
import { IDataTestidProp } from '@/utils/types/types';
import {
  ExpenditureTypeEnum,
  ModelWaybill,
  PositionItemType
} from '@pksep/zod-shared';

export interface IConsumptionItem {
  entityId: number;
  entityType: PositionItemType;
  numberOrder: string;
  typeLabel: string;
  name: string;
  count: number;
  consumator: string;
  consumatorId: number | null;
  discontinued: boolean;
  attention: boolean;
  shipmentsId?: number;
  description?: string;
}

export interface IConsumptionOrder {
  id: number;
  orderId: number; // waybill | shComplit
  date: string;
  base: string;
  baseId: number | null;
  items: IConsumptionItem[];
  type: ExpenditureTypeEnum;
}

export interface IConsumptionTableOrder
  extends Omit<IConsumptionOrder, 'items'> {
  items: (IConsumptionItem & { popover: ITableItemPopoverOption[] })[];
}

export interface IConsumptionScladTableProps
  extends IDataTestidProp,
    ITableLoadProps,
    ITableProps {
  orders: IConsumptionOrder[];
  rowOffset?: number;
  forPrint?: boolean;
  selectedColumns?: ReadonlySet<string>;
}

export interface IUnmountSaveExpenditureWaybill {
  expenditure: number;
  waybill: ModelWaybill;
}

export interface IConsumptionScladTableEmit
  extends ITableEmit,
    ITableRefreshEmit {
  (e: 'unmount-save-waybill', data: IUnmountSaveExpenditureWaybill): void;
}
