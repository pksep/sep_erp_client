import { EnumEntityDeliveryItem, UnitsEnum } from '@sep-erp-server/zod-shared';

export interface IDeliveryItem {
  entityId: number;
  name: string;
  type: EnumEntityDeliveryItem;
  quantity: number;
  sum: number;
  ezType: UnitsEnum;
  description?: string;
}
export interface IDeliveryChoosedTableProps {
  items: IDeliveryItem[];
}

export interface IDeliveryChoosedTableEmit {
  (e: 'unmount-delete-item', unique: [number, EnumEntityDeliveryItem]): void;
  (e: 'unmount-change-item', item: IDeliveryItem): void;
}
