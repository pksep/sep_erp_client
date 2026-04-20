import { IYModal, IYModalEmit } from '@/UI/interfaces/interfaces';
import type { IDataTestidProp } from '@/utils/types/types';

export interface IModalProductionTaskOneProps extends IDataTestidProp {
  productionTaskId: number;
}

export interface IModalProductionTaskOneNewProps extends IYModal {
  id: number | null | undefined;
}

export interface IModalProductionTaskOneEmit extends IYModalEmit {
  (e: 'unmount-change-date', value: Date): void;
}

export interface IProductionTaskConsumerOrder {
  id: number;
  name: string;
  dateShipment: string;
}
