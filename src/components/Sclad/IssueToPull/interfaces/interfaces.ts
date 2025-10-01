import type { IDataTestidProp } from '@/utils/types/types';
import { ITableItemState, IYModal } from '@/UI/interfaces/interfaces';

export interface IModalShComlitProps extends IDataTestidProp, IYModal {
  shipmentsId?: number | null;
  change_complect?: any;
  selectedShipments?: any[];
}

export interface IModalShComlitUpdateProps extends IDataTestidProp, IYModal {
  complitId: number | undefined | null;
  dataTestid?: string;
}

export interface IShippedItemGoods extends ITableItemState {
  id: number;
  productId: number;
  numberOrder: string;
  designation: string;
  nameOrder: string;
  nameProduct: string;
  shippedByCurrentShipments: number;
  totalShipped: number;
  remaining: number;
  dateFactShipment: string;
  nameCollector: string;
  nameController: string;
}

export interface IShippedGoodsTableProps {
  items: IShippedItemGoods[];
}
