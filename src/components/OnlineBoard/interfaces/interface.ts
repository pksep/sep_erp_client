import { OnlineBoardEnum } from '@/utils/enums';
import { OrderTypeEnum } from '@/views/Production/ProductionTask/enums/enum';
import {
  ActionEntityTypes,
  AssembleIzdEnum,
  IFiltersByUserProductionTask,
  IGetDeficitsDetalByProductionTask,
  ModelMarks,
  ModelOperation,
  ModelProductionTask,
  ModelUser,
  ModuleInclude,
  ProductionPlanSortField,
  StockOrderType,
  tablesEnumConfig
} from '@pksep/zod-shared';
import type { ITotalTimeForOnlineBoard } from '@pksep/zod-shared/dist/production-tasks/interfaces/online-board';
import { IRangeForDatePicker } from '@pksep/yui';
import { ComputedRef } from 'vue';
import {
  ITableLoadProps,
  ITableProps,
  ITableRefreshEmit,
  ITableSelectProps,
  ITableSortEmit,
  ITableSortProps
} from '@/UI/interfaces/interfaces';
import type { IParentItems } from '@/UI/interfaces/parent-filter';

export interface IOnlineBoardProductionEntity {
  attention?: boolean;
  ava_path?: string | null;
  ava_thumbnail_path?: string | null;
  description?: string | null;
  designation?: string | null;
  discontinued?: boolean;
  id: number;
  name?: string | null;
  warehouseReadinessDate?: string | Date | null;
}

/** Поддерживает миниатюры и ответы сервера, где они ещё не передаются. */
export interface IOnlineBoardProductionMOItem
  extends IGetDeficitsDetalByProductionTask {
  detalThumbnailPath?: string | null;
}

export interface IOnlineBoardProductionOperation extends ModelOperation {
  startTime?: string | Date | null;
  calculateNeedsTime?: string | Date | null;
  countCreated?: number;
  isCorrectDate?: boolean;
  minutesToDo?: number;
}

export interface IOnlineBoardProductionItem {
  actualCount?: number;
  actualCountByProduction?: number;
  actualCountByProductionTotal?: number;
  calculateNeedsTime?: string | Date | null;
  calculatedCreateTime?: string | Date | null;
  childrenCalculateNeedsTime?: string | Date | null;
  dueData: string | Date;
  entity: IOnlineBoardProductionEntity;
  firstPlanReadyDate?: string | Date | null;
  id: number;
  idx: number;
  isHasIncorrectDate?: boolean;
  isHasMaterial?: boolean;
  isOrderedByStockOrder?: boolean;
  number: number;
  operations?: IOnlineBoardProductionOperation[];
  productionDelay?: number | null;
  productionTaskId: number;
  productionTime?: number;
  productionTimeCurrent?: number;
  productionTimeRemaining?: number;
  quantityToComplect?: number;
  shipment_id?: number | null;
  startTime?: string | Date | null;
  startTimeDelay?: number | null;
  workStartReadinessDelay?: number | null;
  calculatedStartTimeDelay?: number | null;
  type_izd?: ActionEntityTypes;
  workingType: StockOrderType;
}

export interface IOnlineBoardProductionTask {
  calculateNeedsTime?: string | Date | null;
  calculatedCreateTime?: string | Date | null;
  childrenCalculateNeedsTime?: string | Date | null;
  due_data: string | Date;
  id: number;
  isHasIncorrectDate?: boolean;
  isHasMaterial?: boolean;
  production: IOnlineBoardProductionSourceItem[];
  productionDelay?: number | null;
  startTimeDelay?: number | null;
  workStartReadinessDelay?: number | null;
  calculatedStartTimeDelay?: number | null;
  working_type: StockOrderType;
}

export type IOnlineBoardProductionSourceItem = Omit<
  IOnlineBoardProductionItem,
  | 'calculateNeedsTime'
  | 'calculatedCreateTime'
  | 'childrenCalculateNeedsTime'
  | 'dueData'
  | 'isHasIncorrectDate'
  | 'isHasMaterial'
  | 'number'
  | 'productionDelay'
  | 'productionTaskId'
  | 'startTimeDelay'
  | 'calculatedStartTimeDelay'
  | 'workingType'
>;

export interface IOperationTabelProps<
  T extends tablesEnumConfig = tablesEnumConfig
> extends ITableProps,
    ITableSelectProps<T>,
    ITableSortProps<T>,
    ITableLoadProps {
  page: number;
  searchString: string;
  workingType?: StockOrderType;
  items: any[];
  totalTimePerItem: number;
  totalTime: number;
  totalRemainingTime: number;
  typeOperationIds?: number[] | null;
  isErrorFetch?: boolean;
}

export interface IOperationTableEmit<
  T extends ProductionPlanSortField = ProductionPlanSortField
> extends ITableSortEmit<T>,
    ITableRefreshEmit {
  (e: 'unmount-search', value: string): void;
  (e: 'unmount-pagination', event: Event): void;
  (e: 'unmount-ban-mark', mark: ModelMarks, taskId: number): void;
  (
    e: 'unmount-change-operations',
    newOperations: ModelOperation[],
    taskId: number
  ): void;
}

export interface IFilterObject {
  productionWorkType: StockOrderType;
  assemblyType?: AssembleIzdEnum;
  typeOperationIds: number[] | null;
  employeIds: number[];
  searchStr: string;
  byParents: {
    productIds: number[];
    cbedIds: number[];
    detalIds: number[];
  };
  childrenByProductionTaskIds: number[];
  byOrder: {
    customer: OrderTypeEnum | null;
    orderId: number | number[] | null;
  };
  onlyDeficit?: boolean;
  range: IRangeForDatePicker;
  userByProductioinTask: IFiltersByUserProductionTask;
  isReadnessToComplectation: boolean;
}

export interface IBoardFilterProps {
  modelsInclude?: ModuleInclude[];
  type: OnlineBoardEnum;
  workingType?: StockOrderType;
  isDisabled?: boolean;
  tooltipTextDate: string | undefined | null;
  initialFilters?: Partial<IFilterObject>;
}

export interface IOperationTableProduction
  extends ITotalTimeForOnlineBoard,
    ITableProps,
    ITableSelectProps<tablesEnumConfig>,
    ITableSortProps<tablesEnumConfig>,
    ITableLoadProps {
  items?: IOnlineBoardProductionItem[];
  workingType: StockOrderType;
  searchString?: string;
  page: number;
  typeOperationIds?: number[] | null;
  isErrorFetch?: boolean;
}

export interface IOperationTableProductionEmit
  extends ITableSortEmit<ProductionPlanSortField> {
  (e: 'unmount-dbclick', item: IOnlineBoardProductionItem): void;
  (e: 'unmount-search', value: string): void;
  (e: 'unmount-pagination', event: Event): void;
  (e: 'unmount-ban-mark', mark: ModelMarks, taskId: number): void;
  (
    e: 'unmount-change-operations',
    newOperations: ModelOperation[],
    taskId: number
  ): void;
}

export interface IStateBoardFilter {
  defaultOption?: string[];
  defaultSelectedOperations: string[];
  initialParentIds?: IParentItems[];
  selectedOrderIds?: number[];
  operationModalKey?: string | null;
  productionTaskModalKey?: null | number;
  keyModalUser: string | null;
  showModalUser?: boolean;
  rangeToTable?: any;
  filterObject: IFilterObject;
  selectProductionTasks: ModelProductionTask[];
  shipmentsModalKey?: null;
  shipmentsInclude?: string[];
  shipmentsCustomer?: OrderTypeEnum[];
  userInformation?: any;
  operations: ModelOperation[];
  getUsers?: ComputedRef<ModelUser[]>;
}
