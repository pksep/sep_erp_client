import { IDataTestidProp } from '@/utils/types/types';
import { ModelStockOrder } from '@pksep/zod-shared';

export interface IWorkersForIzdTableItem {
  id: number;
  countCreate: number;
  ordered: number;
  countShipments: number;
  stockOrder: ModelStockOrder;
  wearehouseReadinessDate: string | null;
}

export interface IWorkersForIzdTableWithAction extends IWorkersForIzdTableItem {
  isSelected: boolean;
}
export interface IWorkersForIzdTableProps extends IDataTestidProp {
  orders: IWorkersForIzdTableItem[];
}

export interface IWorkersForIzdTableEmits {
  (e: 'unmount-select', id: number[]): void;
  (e: 'unmount-change', id: number, value: number): void;
  (
    e: 'unmount-change-warehouse-readiness-date',
    id: number,
    value: Date | null
  ): void;
}
