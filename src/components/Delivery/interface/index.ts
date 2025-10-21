import { IOption } from '@/components/interface';
import { IDataTestidProp } from '@/utils/types/types';
import { EnumEntityDeliveryItem, UnitsEnum } from '@sep-erp-server/zod-shared';

export interface IDeliveryItem {
  entityId: number;
  name: string;
  type: EnumEntityDeliveryItem;
  quantity: number;
  sum: number;
  ezType: UnitsEnum;
  unitId: number;
  availableUnits: IOption<number>[];
  description?: string;
}
export interface IDeliveryChoosedTableProps extends IDataTestidProp {
  items: IDeliveryItem[];
}

export interface IDeliveryChoosedTableEmit {
  (e: 'unmount-delete-item', unique: [number, EnumEntityDeliveryItem]): void;
  (e: 'unmount-change-item', item: IDeliveryItem): void;
}
