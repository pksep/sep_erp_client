import { ITableItemPopover, ITableItemState } from '@/UI/interfaces/interfaces';
import { IDataTestidProp } from '@/utils/types/types';
import { StockOrderType, WorkingItemType } from '@pksep/zod-shared';
import { IRangeForDatePicker } from '@pksep/yui';
import type { IProductionTaskHighlightEntity } from './parent-highlight';

export interface IProductionFetchErrorProps {
  isFetchError?: boolean;
}

export interface IProductionTableRefreshEmit {
  (e: 'unmount-refresh'): void;
}

export interface ITableUserByProductionEmployee {
  countPostion: number;
  countStoragePosition: number;
  countEntity: number;
  countStorageEntity: number;
  time: string;
  storageTime: string;
  operationName?: string;
}

interface ITableEntityByProductionTaskItem {
  id: number;
  name: string;
  employee: ITableUserByProductionEmployee;
  currentEmployee: ITableUserByProductionEmployee[];
}

// TableUserByProduction

export interface ITableUserByProductionTaskItem
  extends ITableEntityByProductionTaskItem {
  tabelNumber: string;
}

export interface ITableUserByProductionTaskItemWithAction
  extends ITableUserByProductionTaskItem,
    ITableItemPopover {}

export interface ITableUserByProductionTaskProps
  extends IDataTestidProp,
    IProductionFetchErrorProps {
  selectedColumns?: Set<string>;
  items: ITableUserByProductionTaskItem[];
  orderType: StockOrderType;
}

export interface ITableUserByProductionTaskEmit
  extends IProductionTableRefreshEmit {
  (e: 'unmount-select-user', id: number): void;
}

export interface ITableTaskByEntityItem {
  id: number;
  dateCreate: string;
  type: string;
  timeExecution: string;
  totalPercent: number;
  dateExecution: string;
  description: string;
}

export interface ITableTaskByEntityProps
  extends IDataTestidProp,
    IProductionFetchErrorProps {
  items: ITableTaskByEntityItem[];
}

export interface ITableTaskByEntityEmit extends IProductionTableRefreshEmit {}

// TableEquipmentByProduction

export interface ITableEquipmentByProductionTaskItem
  extends ITableEntityByProductionTaskItem {}

export interface ITableEquipmentByProductionTaskItemWithAction
  extends ITableEquipmentByProductionTaskItem,
    ITableItemPopover {}

export interface ITableEquipmentByProductionTaskEmit
  extends IProductionTableRefreshEmit {
  (e: 'unmount-select-equipment', id: number): void;
}

export interface ITableTaskByEquipmentItem {
  id: number;
  dateCreate: string;
  type: string;
  timeExecution: string;
  totalPercent: number;
  dateExecution: string;
  description: string;
}

export interface ITableEquipmentByProductionTaskProps
  extends IDataTestidProp,
    IProductionFetchErrorProps {
  selectedColumns?: Set<string>;
  items: ITableEntityByProductionTaskItem[];
}

export interface ITableProductionResultWorkItem {
  id: number;
  tabel: string;
  name: string;
  countPosition: number;
  countEntity: number;
  executionTime: number;
}

export interface ITableProductionResultWorkProps
  extends IDataTestidProp,
    IProductionFetchErrorProps {
  selectedColumns?: Set<string>;
  items: ITableProductionResultWorkItem[];
  range?: IRangeForDatePicker;
}

export interface ITableProductionResultWorkEmit
  extends IProductionTableRefreshEmit {}

export interface IProductionTaskPosition extends ITableItemState {
  id: number;
  idx: number;
  entityId: number;
  entityType: WorkingItemType;
  stockOrderType: StockOrderType;
  stockOrderId: number;
  name: string;
  image: string;
  designation: string;
  numberOrder: string;
  dateShipment: string;
  ordered: number;
  planedByProductionTask: number;
  accessPlaned: number;
  operations: number;
  readness: number;
  deficit: number;
  timeToProduction: string;
  myQuantity: number;
  initialMyQuantity: number;
  completedQuantity?: number;
  hasParallelAssignments?: boolean;
  timeToProductionMyQuantity: string;
  isOrderedByStockOrder?: boolean;
}

export interface IProductionTaskPositionWithAction
  extends IProductionTaskPosition,
    ITableItemPopover {}

export interface IProductionTaskFamilyPositionRow
  extends Omit<IProductionTaskPosition, 'id'> {
  id: string;
  entityPositionId: number;
  isQuantityEditable: boolean;
  ownTimeToProductionMyQuantity: string;
  productionTaskId: number;
  parentProductionTaskId: number | null;
  subtaskNumber: number | null;
  subtaskOrder: number | null;
  transferableQuantity: number;
  children: IProductionTaskFamilyPositionRow[];
}

export interface IProductionTaskFamilyPositionRowWithAction
  extends IProductionTaskFamilyPositionRow,
    ITableItemPopover {
  children: IProductionTaskFamilyPositionRowWithAction[];
  ownQuantity: number;
}

export interface IProductionTaskFamilyPositionTableProps
  extends IDataTestidProp {
  items: IProductionTaskFamilyPositionRow[];
  highlightedParents?: readonly IProductionTaskHighlightEntity[];
  allowSplit?: boolean;
  allowOperationSplit?: boolean;
  selectedExcelColumns?: ReadonlySet<string>;
}

export interface IProductionTaskFamilyPositionTableEmit {
  (
    e: 'unmount-split-operation',
    entityId: number,
    productionTaskId: number
  ): void;
  (e: 'unmount-delete', entityId: number, productionTaskId: number): void;
  (e: 'unmount-change-quantity', entityId: number, quantity: number): void;
  (e: 'unmount-request-save'): void;
  (
    e: 'unmount-change-order',
    quantities: IProductionTaskPositionQueueItem[],
    newIndex: number
  ): void;
  (e: 'unmount-split', entityId: number): void;
}

export interface IProductionTaskPositionTableProps extends IDataTestidProp {
  items: IProductionTaskPosition[];
  readonly?: boolean;
  allowSplit?: boolean;
  showReadonlyActions?: boolean;
  readonlyReorder?: boolean;
}

export interface IProductionTaskPositionQueueItem {
  id: number;
  queue: number;
}

export interface IProductionTaskPositionTableEmit {
  (e: 'unmount-delete', id: number): void;
  (
    e: 'unmount-change-order',
    quantities: IProductionTaskPositionQueueItem[],
    newIndex: number
  ): void;
  (e: 'unmount-change-quantity', id: number, quantity: number): void;
  (e: 'unmount-split', id: number): void;
}
