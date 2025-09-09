import { modelsInclude } from '@/components/IssueShipment/interfaces/interfaces';
import type { IDataTestidProp } from '@/utils/types/types';
import { IzdType } from '@sep-erp-server/zod-shared';
import { ITableEmit, IYModal } from '@/UI/interfaces/interfaces';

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

export interface ITableCompletKit {
  id: number;
  dataExecute: string;
  count: number;
  description: string;
  executer: string;
  executerId: number;
  isActualSpecification: boolean;
}

export interface ITableComplectItem {
  id: number;
  quantityToComplect: number;
  entityId: number;
  image: string;
  discontinued: boolean;
  description?: string;
  descriptionComplect?: string;
  attention: boolean;
  designation: string;
  name: string;
  ordred: number;
  dateUrgency: string;
  dataShipment: string;
  operations: number;
  deficits?: number;
  status: number;
  readness: number;
  complited: number;
  remaining: number;
  kits: ITableCompletKit[] | null;
}

interface IPopoverOption {
  value: string;
  function: () => void;
}

export interface ITableComplectKitWithAction extends ITableCompletKit {
  kitPopover: IPopoverOption[];
}

export interface ITableComplectItemWithAction
  extends Omit<ITableComplectItem, 'kits'> {
  isSelecte: boolean;
  shipmentPopover: IPopoverOption[];
  kits: ITableComplectKitWithAction[] | null;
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
