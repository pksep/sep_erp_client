import { modelsInclude } from '@/components/IssueShipment/interfaces/interfaces';
import type { IDataTestidProp } from '@/utils/types/types';
import { IzdType } from '@sep-erp-server/zod-shared';
import { IYModal } from '@/UI/interfaces/interfaces';

export interface IModalComplectKitProps extends IDataTestidProp, IYModal {
  selectKit?: any;
}

export interface IModalUncomplectKitProps extends IDataTestidProp, IYModal {
  selectKit?: any;
}

export interface IModalAddNewWaybillProps extends IDataTestidProp, IYModal {
  assemblyId?: number;
  typeOpen?: 'see' | 'add';
}

export interface IModalDeepDeficitForObjectProps extends IDataTestidProp {
  assembly?: any;
  prevIzd?: {
    id?: number;
    type?: string;
  };
}

export interface IModalDeficitForObjectProps extends IDataTestidProp {
  assemblyIdProps?: number;
  prevIzd?: {
    id: number;
    type: string;
  }[];
}

export interface IModalListWaybillForStockProps extends IDataTestidProp {
  stock_id: number;
  stock_type: string;
}

export interface IModalDeficitForObjectProps extends IDataTestidProp {
  assemblyIdProps?: number;
  prevIzd?: {
    id: number;
    type: string;
  }[];
}

export interface IModalListWaybillForStockProps extends IDataTestidProp {
  stock_id: number;
  stock_type: string;
}

export interface ITableComplectProps extends IDataTestidProp {
  type?: IzdType.product | IzdType.cbed;
  parentType?: any;
  modelsInclude?: modelsInclude[];
}
