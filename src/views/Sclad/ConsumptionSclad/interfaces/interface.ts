import { EnumConsumptionOrder } from '@/views/Sclad/ConsumptionSclad/enum/enum';
import { PositionItemType } from '@sep-erp-server/zod-shared';
import { IPopoverOption } from 'sep-yui/dist/components/Popover/interface/interface';

export interface IConsumptionItem {
  entityId: number;
  entityType: PositionItemType;
  numberOrder: string;
  typeLabel: string;
  name: string;
  count: number;
  consumator: string;
}

export interface IConsumptionOrder {
  id: number;
  date: string;
  base: string;
  baseId: number | null;
  items: IConsumptionItem[];
  type: EnumConsumptionOrder;
}

export interface IConsumptionTableOrder
  extends Omit<IConsumptionOrder, 'items'> {
  items: (IConsumptionItem & { popover: IPopoverOption[] })[];
}

export interface IConsumptionScladTableProps {
  orders: IConsumptionOrder[];
}
