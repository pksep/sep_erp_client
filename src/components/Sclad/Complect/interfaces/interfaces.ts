import { modelsInclude } from '@/components/IssueShipment/interfaces/interfaces';
import type { IDataTestidProp } from '@/utils/types/types';
import { IzdType } from '@sep-erp-server/zod-shared';
import { ITableEmit, IYModal } from '@/UI/interfaces/interfaces';

export interface IModalComplectKitProps extends IDataTestidProp {
  selectKit?: any;
}

export interface IModalUncomplectKitProps extends IDataTestidProp {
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

export interface ITableComplitKit {
  dataExecute: string;
  count: number;
  executer: string;
  executerId: number;
  isActualSpecification: boolean;
}

export interface ITableComplectItem {
  id: number;
  entityId: number;
  image: string;
  discontinued: boolean;
  designation: string;
  name: string;
  ordred: number;
  dateUrgency: string;
  dataShipment: string;
  operations: number;
  status: number;
  deficits: number;
  readness: number;
  complited: number;
  remaining: number;
  kits: ITableComplitKit[] | null;
}

interface IPopoverOption {
  value: string;
  function: () => void;
}

export interface ITableComplectItemWithAction extends ITableComplectItem {
  isSelecte: boolean;
  shipmentPopover: IPopoverOption[];
  kitPopover: IPopoverOption[];
}

export interface ITableComplectNewProps extends IDataTestidProp {
  items: ITableComplectItem[];
  type: IzdType.product | IzdType.cbed;
}

export interface ITableComplectEmit extends ITableEmit {}

export interface ITableComplectProps extends IDataTestidProp {
  type?: IzdType.product | IzdType.cbed;
  parentType?: any;
  modelsInclude?: modelsInclude[];
}
