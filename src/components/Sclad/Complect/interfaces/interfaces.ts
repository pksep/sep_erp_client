import { modelsInclude } from '@/components/IssueShipment/interfaces/interfaces';
import { IzdType } from '@sep-erp-server/zod-shared';

export interface IModalComplectKitProps {
  selectKit?: any;
}

export interface IModalUncomplectKitProps {
  selectKit?: any;
}

export interface IModalAddWaybillProps {
  assemblyId: number;
  type_open?: 'see' | 'add';
}

export interface IModalDeepDeficitForObjectProps {
  assembly?: any;
  prevIzd?: {
    id?: number;
    type?: string;
  };
}

export interface IModalDeficitForObjectProps {
  assemblyIdProps?: number;
  prevIzd?: {
    id: number;
    type: string;
  }[];
}

export interface IModalListWaybillForStockProps {
  stock_id: number;
  stock_type: string;
}

export interface ITableComplectProps {
  type?: IzdType | 'all';
  parentType?: any;
  modelsInclude?: modelsInclude[];
}
