import {
  EntityTypes,
  IzdType,
  IUnitsMeasurement,
  ModelMarks,
  ModelAssemble,
  ModelOperation,
  ModelProductDeficit,
  ModelStockOrder,
  ModelStockOrderItem,
  ModelTypeOperation,
  ProductionOperationType,
  StatusStockOrderEnum
} from '@pksep/zod-shared';

import type { IDataTestidProp } from '@/utils/types/types';
import type { IOperationPathStartTimeOperation } from '@/components/ProductionTask/interface/operation-path-start-time';
import type { IPermissionDisabledDirectiveValue } from '@/utils/directives/interface/v-permission-disabled.interface';
import { IYModal, IYModalEmit } from '@/UI/interfaces/interfaces';
import { IModelStockOrderItem } from '@/stores/interfaces/stock-order';

export enum TypeComing {
  metalloworking = 'Металлообработка',
  provider = 'Поставщики',
  assembly = 'Сборка'
}

export enum AssemblyTypeIzdEnum {
  cbed = IzdType.cbed,
  prod = IzdType.product
}

export interface IModalEditTreatmentProps extends IDataTestidProp {
  treatment: any;
  type_treatment: string;
}

export interface IModalMarkProps extends IDataTestidProp {
  open?: boolean;
  maxByComplect?: number;
  isHideComplet?: boolean;
  operationId?: number;
  id?: number;
  typeIzd?: ProductionOperationType;
  tOperationId?: number;
  markId?: number;
  update?: boolean;
  productionTaksId?: number;
}

export interface IModalNeedShipmentsToScladProps
  extends IDataTestidProp,
    IYModal {
  type: IzdType | undefined | null;
  id: number | null | undefined;
  acess?: boolean;
}

export interface IBelonginItem {
  id: number;
  name: string;
  designation: string;
  type: IzdType;
  typeLabel: string;
  shipmentsCount: number;
  productionOrdered: number;
  needsForIzd: number;
  needsForIzdSclad: number;
  popovers: {
    value: string;
    function: () => void;
  }[];
}

export interface IMaterialDemandValueProps {
  value?: number | null;
  units?: IUnitsMeasurement[];
  pieces?: number;
}

export interface IModalNormTimeOperationProps extends IDataTestidProp {
  type: IzdType.cbed | 'det' | IzdType.product;
  izdelie: any;
}

export interface IDeliverieToIzed {
  id: number;
  numberOrder: string;
  dateCreated: string;
  countEntityInDelivery: number;
  totalQty: number;
  remainingQty: number;
  unit: string;
  shippedEntityInDelivery: number;
  company: {
    id: number;
    name: string;
  };
}

export interface IStockOrderItemWithRequiredReadinessTime
  extends ModelStockOrderItem {
  // В ответе сервера заказ содержит стандартное время последнего сохранения.
  stock_order?: ModelStockOrder & { updatedAt?: string | null };
  requiredReadinessTime?: string | null;
}

export interface IParentStockOrderItem
  extends IStockOrderItemWithRequiredReadinessTime {
  countPerStockOrderItem: number;
  deficitByStockOrderItem: number;
  relativeId: number;
  relativeDesignation?: string | null;
  relativeName?: string | null;
  relativeType: IzdType;
}

export interface IShipmentsAndOrdersResponse {
  shipments?: any[];
  stock_orders_items?: IStockOrderItemWithRequiredReadinessTime[];
  parents_stock_orders_items?: IParentStockOrderItem[];
}

export interface IModalShComplitList extends IDataTestidProp, IYModal {
  shipmentId?: number;
  dataTestid?: string;
}

export interface IModalShipmentsToIzedProps extends IDataTestidProp {
  open?: boolean;
  id: number | null;
  type: EntityTypes | IzdType | null;
  onlyByerOrder?: boolean;
  acess?: boolean;
}

export interface IModalShipmentsToIzedEmit
  extends IYModalEmit,
    IModalStockOrderSubEmit {}

export interface IModalStartProductionProps extends IDataTestidProp, IYModal {
  parametrs: {
    izd: any | ModelProductDeficit;
    type: IzdType;
  } | null;
  actionPermission?: IPermissionDisabledDirectiveValue;
}

export interface IStartProductionCurrentRow {
  id: number;
  name: string;
  designation: string;
  description?: string | null;
  attention?: boolean;
  discontinues?: boolean;
  myQuantity: number;
  shipmentsCount: number;
  shipments_kolvo: number;
  minRemaining: number;
  signature: string;
}

export interface IStartProductionModalRow
  extends Omit<IStartProductionCurrentRow, 'signature'> {
  my_kolvo?: string | number;
  requiredDate: Date | null;
}

export type TModalStartProductionSave<T> = T & { myQuantity: string };

export interface IModalStartProductionEmit<T = any | ModelProductDeficit> {
  (e: 'unmount-close'): void;
  (e: 'unmount-save', res: TModalStartProductionSave<T>[]): void;
}
export type TModalStockOrderType = 'show' | 'edit';
export interface IModalStockOrderProps extends IDataTestidProp, IYModal {
  stockOrderId: number | null;
  archivePermission?: IPermissionDisabledDirectiveValue;
}

export interface IModalStockOrderSubEmit {
  (e: 'unmount-delete-stock-order', stockOrder: ModelStockOrder): void;
  (
    e: 'unmount-delete-stock-order-item',
    stockOrderItem: ModelStockOrderItem
  ): void;
  (
    e: 'unmount-change-stock-order-item',
    newStockOrder: ModelStockOrderItem,
    oldStockOrder: ModelStockOrderItem
  ): void;
}

export interface IModalStockOrderEmit extends IModalStockOrderSubEmit {
  (e: 'unmount-close'): void;
  (e: 'unmount-end-animation'): void;
}

export interface IModalWorkersForIzdProps extends IDataTestidProp, IYModal {
  type: IzdType | null | undefined;
  izd?: { id: number; name: string; designation?: string } | null;
}

export interface IModalWorkersForIzdEmit extends IYModalEmit {
  (e: 'unmount-update', izdId: number): void;
  (e: 'unmount-delete-all'): void;
}

export interface IModalWorkingsOperationsProps
  extends IYModal,
    IDataTestidProp {
  isType: ProductionOperationType;
  workingArr?: any[];
  onlySelected?: boolean;
}

export interface IModalWorkingsOperationsEmits extends IYModalEmit {
  (e: 'unmount-operations', oper: ModelTypeOperation): void;
}

export interface IOperationPathInfoProps extends IDataTestidProp {
  productionTaskId?: number | null;
  productionTaskQuantity?: number | null;
  isAssembly?: boolean;
  isFetchError?: boolean;
  tp: any;
  izdeles: any;
  metaloworkingId?: number;
}

export type OperationPathDelayField =
  | 'workStartReadinessDelay'
  | 'calculatedStartTimeDelay';

export type OperationWithDelay = ModelOperation &
  Partial<Record<OperationPathDelayField, number | null>>;

/** Операция из обогащённого ответа производственного пути выбранного ПЗ. */
export interface IOperationPathTaskOperation
  extends IOperationPathStartTimeOperation {
  countCreated?: number;
  /** Количество конкретного назначения для показателей его строки. */
  assignmentQuantity?: number;
  /** Проекция исходных отметок на сохранённое выполненное количество выбранного ПЗ. */
  productionTaskMarks?: ModelMarks[];
}

/** Строка назначения с общими ячейками номера и названия операции. */
export interface IOperationPathDisplayRow {
  rowKey: string;
  operation: IOperationPathTaskOperation & { rowSpan: number };
  sourceOperation: IOperationPathTaskOperation;
  operationRowspan: number;
  isFirstOperationRow: boolean;
  isSplit: boolean;
  marks: Array<ModelMarks & { idx?: number }>;
  brak?: boolean;
}

export type OperationPathQuantitySource = Pick<
  ModelAssemble,
  'kolvo_shipments' | 'kolvo_create'
>;

export interface IOperationPathInfoEmit {
  (e: 'unmount-refresh'): void;
  (e: 'unmount-operation', operation: ModelOperation): void;
  (e: 'unmount-mark', mark: ModelMarks): void;
  (e: 'unmount-ban-mark', mark: ModelMarks): void;
  (e: 'unmount-change-operations', newOperations: ModelOperation[]): void;
}

export interface ISelectTypeComingProps extends IDataTestidProp {
  typeComing: TypeComing;
}

export type TTableStockOrderItemBadgesType = 'green' | 'pink' | 'blue';

export interface ITableStockOrderItem
  extends IModelStockOrderItem,
    IDataTestidProp {
  isSelected: boolean;
  status: StatusStockOrderEnum;
  isDisabled: boolean;
}

export interface IComputedTableStockOrderItem extends ITableStockOrderItem {
  statusLabel: string;
  statusBadgesType: TTableStockOrderItemBadgesType;
}

export interface ITableStockOrderItemsProps extends IDataTestidProp {
  items: IModelStockOrderItem[];
  numberOrder: string;
}

export interface ITableStockOrderItemsEmit {
  (e: 'unmount-select', ids: number[]): void;
  (e: 'unmount-search', value: string): void;
  (e: 'unmount-changed-items', changed: ITableStockOrderItem[]): void;
}

export interface ITableShipmentsList {
  rowSpan?: number;
  numberComplit?: string;
  dateShipmentsFakt?: string;
  numberOrder?: string;
  kol?: number;
  id?: number;
}
