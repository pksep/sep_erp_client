import { modelsInclude } from '@/components/IssueShipment/interfaces/interfaces';
import type { IWaybillByStockOrder } from '@/api/interface/waybill.interface';
import type { IDataTestidProp } from '@/utils/types/types';
import type { AssemblyPlanSortField } from '@pksep/zod-shared';
import {
  IzdType,
  type assemblyWaybillType,
  type ComplectationMaterialRow,
  type EntityCommonSpecificationArray,
  type ModelCbed,
  ModelComment,
  ModelAssembleKit,
  type ModelDetal,
  type ModelDocuments,
  type ModelProduct,
  type ModelStockOrderItem,
  ModelOperation,
  ModelShipments,
  ProductionPlanSortField
} from '@pksep/zod-shared';
import {
  ITableEmit,
  ITableItemPopoverOption,
  ITableLoadProps,
  ITableProps,
  ITableRefreshEmit,
  ITableSortEmit,
  ITableSortThItemWithNumber,
  IYModal
} from '@/UI/interfaces/interfaces';

export interface IModalComplectKitProps extends IDataTestidProp, IYModal {
  selectKit?: any;
}

export interface IModalUncomplectKitProps extends IDataTestidProp, IYModal {
  selectKit?: any;
}

export interface IModalComplectKitEmits {
  (e: 'unmount', haveChange: boolean): void;
  (e: 'kit-updated', kit: ModelAssembleKit): void;
}

export interface IModalUncomplectKitEmits {
  (e: 'unmount', haveChange: boolean): void;
  (e: 'kit-changed', kit: ModelAssembleKit): void;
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

export interface IModalAddWaybillData {
  ass?: assemblyWaybillType;
  product?: ModelProduct | ModelCbed;
  initListCbed: EntityCommonSpecificationArray;
  initListDetal: EntityCommonSpecificationArray;
  cbed: ModelCbed[];
  detal: ModelDetal[];
  material: (
    | ComplectationMaterialRow
    | assemblyWaybillType['material'][number]
  )[];
  materialPok: IModalAddWaybillData['material'];
  shipmentsList: ModelShipments[];
  documents: ModelDocuments[];
  stockOrders: ModelStockOrderItem[];
  allKolvoSclad: number;
  allKolvoLeftToDo: number;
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
  rowKey: string;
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
  workStartReadinessDelay?: number | null;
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

export interface ITableComplectKitWithAction extends ITableCompletKit {
  kitPopover: ITableItemPopoverOption[];
}

export interface ITableComplectItemWithAction
  extends Omit<ITableComplectItem, 'kits'>,
    IComment {
  isSelecte: boolean;
  shipmentPopover: ITableItemPopoverOption[];
  kits: ITableComplectKitWithAction[] | null;
}

export type TableComplectSortField = Exclude<
  AssemblyPlanSortField,
  ProductionPlanSortField.warehouseReadinessDate
>;

export interface ITableComplectState {
  isShowCbed: boolean;
  isShowProduct: boolean;
  isShowOrders: boolean;
  isShowDescription: boolean;
  isShowHistory: boolean;
  isShowOperation: boolean;
  isShowDeficit: boolean;
  isShowAddWaybill: boolean;
  items: ITableComplectItemWithAction[];
  selectedId: number | null;
  selectedProductionTaskId: number | null;
  selectedDescription: string;
  keyModal: number;
  selectedCommentEntity: ITableComplectItemWithAction | null;
  searchValue: string;
  sortColumns: Record<
    TableComplectSortField,
    ITableSortThItemWithNumber<TableComplectSortField>
  >;
}

export interface ITableComplectNewProps
  extends IDataTestidProp,
    ITableLoadProps,
    ITableProps {
  items: ITableComplectItem[];
  rowOffset?: number;
  type: IzdType.product | IzdType.cbed;
  isErrorFetch?: boolean;
}

export interface ITableComplectEmit
  extends ITableEmit,
    ITableRefreshEmit,
    ITableSortEmit<TableComplectSortField> {}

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
