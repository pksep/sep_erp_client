import { OnlineBoardEnum } from '@/utils/enums';
import { OrderTypeEnum } from '@/views/Production/ProductionTask/enums/enum';
import {
  IFiltersByUserProductionTask,
  ModelAssemble,
  ModelMetaloworking,
  ModelOperation,
  ModelProductionTask,
  ModelUser,
  ModuleInclude,
  StockOrderType
} from '@sep-erp-server/zod-shared';
import { ComputedRef } from 'vue';

export interface IOperationTabelProps {
  page: number;
  searchString: string;
  workingType: StockOrderType;
  items: ModelMetaloworking[] | ModelAssemble[];
  typeOperationId?: number | null;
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
  range: IRange;
  userByProductioinTask: IFiltersByUserProductionTask;
}

export interface IRange {
  start: null | string;
  end: null | string;
}

export interface IBoardFilterProps {
  modelsInclude?: ModuleInclude[];
  type: OnlineBoardEnum;
  workingType: StockOrderType;
}

export interface IOperationTableProduction {
  items?: any[];
  workingType: StockOrderType;
  searchString?: string;
  page: number;
  typeOperationId?: number | null;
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
