import { modelsInclude } from '@/components/IssueShipment/interfaces/interfaces';
import type { IWaybillByStockOrder } from '@/api/interface/waybill.interface';
import type { IDataTestidProp } from '@/utils/types/types';
import {
  IzdType,
  ModelComment,
  ModelOperation,
  ModelShipments,
  ProductionPlanSortField
} from '@pksep/zod-shared';
import {
  ITableEmit,
  ITableLoadProps,
  ITableProps,
  ITableRefreshEmit,
  ITableSortEmit,
  IYModal
} from '@/UI/interfaces/interfaces';

export interface IModalComplectKitProps extends IDataTestidProp, IYModal {
  selectKit?: any;
}

export interface IModalUncomplectKitProps extends IDataTestidProp, IYModal {
  selectKit?: any;
}

export interface IModalAddNewWaybillProps extends IDataTestidProp, IYModal {
  // Накладная либо по assemble, либо по cbed либо по product id
  // Assemble - по заказау
  // cbed и product -  несут информативный характер и не имеют полноты информации
  assemblyId?: number;
  cbedId?: number;
  productId?: number;
  typeOpen?: 'see' | 'add' | 'change';
}

export interface IModalAddWaybillShipmentSource {
  actual_shipment_id?: number | null;
  actual_shipment?: ModelShipments | null;
  shipment?: ModelShipments | null;
  shipments?: ModelShipments[] | null;
}

export interface IModalListWaybillForStockProps
  extends IYModal,
    IDataTestidProp {
  stockId: number | null | undefined;
}

export interface IModalListWaybillForStockState {
  isFetchError: boolean;
  loader: boolean;
  waybils: IWaybillByStockOrder[];
}

export interface IModalDeficitForObjectProps extends IDataTestidProp {
  assemblyIdProps?: number;
  prevIzd?: {
    id: number;
    type: string;
  }[];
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

export interface ITableComplectItem extends IComment {
  id: number;
  quantityToComplect: number;
  productionTaskNumber: number | string;
  orderedByProductionTask: number;
  remainingByProductionTask: number;
  shipmentId?: number | null;
  entityId: number;
  image: string;
  discontinued: boolean;
  description?: string;
  attention: boolean;
  isOrderedByStockOrder?: boolean;
  designation: string;
  name: string;
  ordred: number;
  readinessToComplectDate: string;
  startTimeDelay: number;
  calculatedStartTimeDelay: number | null;
  productionDelay: number;
  dataShipment: string;
  operations: number;
  operationsArr: ModelOperation[];
  deficits?: number;
  status: number;
  readness: number;
  complited: number;
  remaining: number;
  kits: ITableCompletKit[] | null;
  startTime?: string;
  totalTime?: string;
  requiredTime?: string;
  firstPlanReadyDate?: string;
}

interface IPopoverOption {
  value: string;
  function: () => void;
}

export interface ITableComplectKitWithAction extends ITableCompletKit {
  kitPopover: IPopoverOption[];
}

export interface ITableComplectItemWithAction
  extends Omit<ITableComplectItem, 'kits'>,
    IComment {
  isSelecte: boolean;
  shipmentPopover: IPopoverOption[];
  kits: ITableComplectKitWithAction[] | null;
}

export interface ITableComplectNewProps
  extends IDataTestidProp,
    ITableLoadProps,
    ITableProps {
  items: ITableComplectItem[];
  type: IzdType.product | IzdType.cbed;
  isErrorFetch?: boolean;
}

export interface ITableComplectEmit
  extends ITableEmit,
    ITableRefreshEmit,
    ITableSortEmit<
      Exclude<
        ProductionPlanSortField,
        ProductionPlanSortField.warehouseReadinessDate
      >
    > {}

export interface ITableComplectProps extends IDataTestidProp {
  type?: IzdType.product | IzdType.cbed;
  parentType?: any;
  modelsInclude?: modelsInclude[];
}

export interface IComment {
  comment: ModelComment;
}

export interface IModalAddNewWaybillEmits {
  (e: 'close'): void;
  (e: 'unmount-update-comment', params: ModelComment): void;
}
