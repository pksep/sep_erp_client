import { IOption } from '@/components/interface';
import { IDataTestidProp } from '@/utils/types/types';
import { EnumEntityDeliveryItem, IUnitsMeasurement } from '@pksep/zod-shared';

export interface IDeliveryItem {
  entityId: number;
  name: string;
  type: EnumEntityDeliveryItem;
  quantity: number;
  sum: number;
  sumOverridden?: boolean;
  costPrice?: number;
  unitsMeasurement?: IUnitsMeasurement[];
  ezType: string;
  unitId: number;
  plannedDeliveryDate: Date | null;
  availableUnits: IOption<number>[];
  description?: string;
}
export interface IDeliveryChoosedTableProps extends IDataTestidProp {
  items: IDeliveryItem[];
  defaultPlannedDate?: Date | null;
  getItemSum: (item: IDeliveryItem) => number;
}

export interface IDeliveryChoosedTableEmit {
  (e: 'unmount-delete-item', unique: [number, EnumEntityDeliveryItem]): void;
  (e: 'unmount-change-item', item: IDeliveryItem): void;
}
