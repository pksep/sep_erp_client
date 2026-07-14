import { OnlineBoardEnum } from '@/utils/enums';
import { OrderTypeEnum } from '@/views/Production/ProductionTask/enums/enum';
import {
  IFiltersByUserProductionTask,
  ITotalTimeForOnlineBoard,
  ModelMarks,
  ModelOperation,
  ModelProductionTask,
  ModelUser,
  ModuleInclude,
  ProductionPlanSortField,
  StockOrderType,
  tablesEnumConfig
} from '@pksep/zod-shared';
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
  items?: any[];
  workingType: StockOrderType;
  searchString?: string;
  page: number;
  typeOperationIds?: number[] | null;
  isErrorFetch?: boolean;
}

export interface IOperationTableProductionEmit
  extends ITableSortEmit<ProductionPlanSortField>,
    ITableRefreshEmit {
  (e: 'unmount-dbclick', item: any): void;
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
