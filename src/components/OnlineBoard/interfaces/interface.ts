import { OnlineBoardEnum } from '@/utils/enums';
import { OrderTypeEnum } from '@/views/Production/ProductionTask/enums/enum';
import {
  IFiltersByUserProductionTask,
  ITotalTimeForOnlineBoard,
  ModelAssemble,
  ModelMarks,
  ModelMetaloworking,
  ModelOperation,
  ModelProductionTask,
  ModelUser,
  ModuleInclude,
  StockOrderType
} from '@sep-erp-server/zod-shared';
import { IRangeForDatePicker } from 'sep-yui';
import { ComputedRef } from 'vue';

export interface IOperationTabelProps {
  page: number;
  searchString: string;
  workingType: StockOrderType;
  items: ModelMetaloworking[] | ModelAssemble[];
  totalTimePerItem: number;
  totalTime: number;
  totalRemainingTime: number;
  typeOperationId?: number | null;
}

export interface IOperationTableEmit {
  (e: 'unmount-search', value: string): void;
  (e: 'unmount-pagination', page: number): void;
  (e: 'unmount-ban-mark', mark: ModelMarks, taskId: number): void;
  (
    e: 'unmount-change-operations',
    newOperations: ModelOperation[],
    taskId: number
  ): void;
}

export interface IFilterObject {
  productionWorkType: StockOrderType;
  typeOperationId: number | null;
  typeOperationIds?: number[] | null;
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

export interface IRange {
  start: null | string;
  end: null | string;
}

export interface IBoardFilterProps {
  modelsInclude?: ModuleInclude[];
  type: OnlineBoardEnum;
  workingType: StockOrderType;
  tooltipTextDate: string | undefined | null;
}

export interface IOperationTableProduction extends ITotalTimeForOnlineBoard {
  items?: any[];
  workingType: StockOrderType;
  searchString?: string;
  page: number;
  typeOperationId?: number | null;
}

export interface IOperationTableProductionEmit {
  (e: 'unmount-dbclick', item: any): void;
  (e: 'unmount-search', value: string): void;
  (e: 'unmount-pagination', page: number): void;
  (e: 'unmount-ban-mark', mark: ModelMarks, taskId: number): void;
  (
    e: 'unmount-change-operations',
    newOperations: ModelOperation[],
    taskId: number
  ): void;
}

export interface IStateBoardFilter {
  defaultOption?: string;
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
