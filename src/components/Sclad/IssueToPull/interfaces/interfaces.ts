import type { IDataTestidProp } from '@/utils/types/types';
import { IYModal } from '@/UI/interfaces/interfaces';

export interface IModalShComlitProps extends IDataTestidProp, IYModal {
  shipmentsId?: number | null;
  change_complect?: any;
  selectedShipments?: any[];
}

export interface IModalShComlitUpdateProps extends IDataTestidProp, IYModal {
  complit: any;
  dataTestid?: string;
}
