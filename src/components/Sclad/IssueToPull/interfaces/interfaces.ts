import type { IDataTestidProp } from '@/utils/types/types';

export interface IModalShComlitProps extends IDataTestidProp {
  shipmentsId: number;
  change_complect?: any;
  selectedSh: any[];
}

export interface IModalShComlitUpdateProps extends IDataTestidProp {
  complit: any;
  dataTestid?: string;
}
