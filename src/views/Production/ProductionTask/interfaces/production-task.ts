import { IYModal, IYModalEmit } from '@/UI/interfaces/interfaces';
import type { IDataTestidProp } from '@/utils/types/types';

export interface IModalProductionTaskOneProps extends IDataTestidProp {
  productionTaskId: number;
}

export interface IModalProductionTaskOneNewProps extends IYModal {
  id: number | null;
}

export interface IModalProductionTaskOneEmit extends IYModalEmit {
  (e: 'unmount-change-date', value: Date): void;
  (e: 'unmont-delete-last-position'): void;
}

export interface IProductionTaskConsumerOrder {
  id: number;
  name: string;
  dateShipment: string;
}
