import {
  ActionEntityTypes,
  AssembleStatus,
  EntityTypes,
  IzdType,
  ModelAssemble,
  ModelMarks,
  ModelMetaloworking,
  ModelOperation,
  OrderTypeEnum
} from '@pksep/zod-shared';

import type { IDataTestidProp, TableHeaderConfig } from '@/utils/types/types';
import {
  IAttentionState,
  IDiscontinuedState,
  ITableItemState,
  ITableLoadProps,
  ITableProps,
  ITableRefreshEmit,
  IYModal,
  IYModalEmit
} from '@/UI/interfaces/interfaces';

export interface IComplectationTableProps extends IDataTestidProp {
  requiredQuantity?: number | null;
  entity: any;
  collected?: number;
  metalloworkin?: ModelMetaloworking & IProductionTaskOrdered;
  assemble?: ModelAssemble & IProductionTaskOrdered;
  entityType?: ActionEntityTypes;
  operation?: IOperationPathHeaderOperation | null;
  productionTaskQuantity?: number | null;
  productionTaskId?: number | null;
}

export interface IProductionTaskOrdered {
  orderedByProductionTask?: number;
}

export interface IOperationPathHeaderOperation extends ModelOperation {
  operationPositionId?: number | null;
  equipmentId?: number | null;
  equipmentName?: string | null;
  userId?: number | null;
  userLogin?: string | null;
  equipment?: { id: number; name: string } | null;
  user?: { id: number; login: string } | null;
}

export interface ILegacyOperationEquipment {
  id: number;
  name: string;
}

export interface IInformationEmit extends ITableRefreshEmit {}

export interface IComplectationTableItem
  extends IAttentionState,
    IDiscontinuedState {
  id: number;
  type: IzdType;
  isOrderedByStockOrder?: boolean;
  name: string;
  designation: string;
  image: string;
  percent: number;
  productionCompletionPercent?: number | null;
  unit?: string;
  opeartionCount?: number;
  calculatedTimePreapare?: string;
  productionDelay?: number | null;
  calculatedTimeComplectation?: string;
  calculatedTimeDelivery?: string | Date;
  requiredTime?: string;
  countPerCbed: number;
  freeCount: number;
  demandByPT: number;
  deficitByPT: number;
  demandByStorage: number;
  totalDeficit: number;
  demandByShipment: number;
}

export interface IComplectationChildProductionDelay {
  productionDelay?: number | null;
}

export interface ICOmplectationTableNewProps extends IDataTestidProp {
  hideCalculatedComplectationDate?: boolean;
  type: IzdType;
  items: IComplectationTableItem[];
  isFetchError?: boolean;
}

export interface IComplectationTableNewEmit extends ITableRefreshEmit {}

export type TOperationPathComplectationTable = 'cbeds' | 'detals' | 'materials';

export interface IModalOperationPathProps extends IDataTestidProp, IYModal {
  assembleId?: number | null;
  operationId?: number | null;
  productionTaskId?: number | null;
}

export interface IModalOperationPathEmit extends IYModalEmit {
  (e: 'unmount-save', assemble: ModelAssemble): void;
  (e: 'unmount-change-options', operations: ModelOperation[]): void;
}

export interface ITableOperationProps
  extends IDataTestidProp,
    ITableProps,
    ITableLoadProps {
  tableHeader: TableHeaderConfig;
  tableBody: IAssemblyTableOperationBodyItem[];
  selected?: Set<number | string>;
  isAssembly?: boolean;
  searchValue?: string;
  tourIdPrefix?: string;
}

export interface ITableOperationBodyProps extends IDataTestidProp {
  operationId: number;
  operationName: string;
  setResponsibleUsers?: boolean;
  q?: string;
  status?: string;
  parentIds?: string;
  ordersIds?: string[] | string;
  orderType?: OrderTypeEnum;
  dataTourId?: string;
}

export interface IAssemblyKitByParent extends IDataTestidProp, IYModal {
  entityId: number | null | undefined;
  entityType: ActionEntityTypes | null | undefined;
}
export interface ITableOperationEmits extends ITableRefreshEmit {
  (e: 'unmount-search', str: string): void;
  (e: 'unmount-pagination', event: Event): void;
  (e: 'mark-updated' | 'mark-added', mark: ModelMarks): void;
  (e: 'process-updated', assembly: ModelAssemble): void;
}

export interface IAssemblyTableOperationBodyItem extends ITableItemState {
  id?: number;
  number?: number;
  entityId?: number;
  type?: EntityTypes;
  ban?: boolean;
  image?: string;
  name?: string;
  articl?: string;
  count?: number;
  operations?: number;
  status: AssembleStatus;
  statusBadgesType: 'orange' | 'blue' | 'green';
  maked?: number;
  remainder?: number;
  preTime?: number;
  auxTime?: number;
  mainTime?: number;
  marks?: {
    id: number;
    dateExecution: string;
    countOfComplete?: number;
    executor: string;
    description?: string;
    kol?: number;
    brak?: boolean;
    quantityShipped?: number;
  }[];
  description?: string;
  current?: {
    id?: number;
    inx?: number;
    maxCreateByComplect: number;
  };
}

export interface ITableAssemblyKit {
  id: number;
  numberKit: string;
  complited: number;
  received: number;
}

export interface ITableAssemblyKitItem {
  id: number;
  designation: string;
  name: string;
  type: string;
  kits: ITableAssemblyKit[];
}

export interface ITableAssemblyKitProps extends IDataTestidProp {
  items: ITableAssemblyKitItem[];
}

export interface ITableAssemblyShipmentOrderItem {
  id: number;
  numberOrder: string;
  dateShipments: string;
  companyName: string;
  quantity: number;
}

export interface ITableAssemblyStorageOrderItem {
  id: number;
  numberOrder: string;
  remainingQuantity: number;
}

export interface ITableAssemblyOrdersProps extends IDataTestidProp {
  selectedColumns?: ReadonlySet<string>;
  shipemntOrders: ITableAssemblyShipmentOrderItem[];
  storageOrders: ITableAssemblyStorageOrderItem[];
  totalShipmentCount: number;
  totalStorageCount: number;
  dataTourPrefix?: string;
  isFetchError?: boolean;
}

export interface ITableAssemblyOrdersEmit extends ITableRefreshEmit {}
