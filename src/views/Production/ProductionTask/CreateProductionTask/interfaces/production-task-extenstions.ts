import { ComputedRef } from 'vue';
import { StockOrderType } from '@pksep/zod-shared';
import {
  IFilterObjectProdTask,
  IDescriptionFilters,
  ICreateProductionTask
} from '@/views/Production/ProductionTask/CreateProductionTask/interfaces/interface';

export interface IProductionTaskItem {
  [key: string]: any;
  isSelected?: boolean;
  typeIzd?: string;
  entity?: {
    techProcesses?: {
      operations?: any[];
    };
  };
  selectedUsers?: any[];
  selectedEquipments?: any[];
}

export interface IUniqueOperation {
  tOperationId: number;
  counts: number;
  productionOperatioins: IProductionTaskItem[];
  [key: string]: any;
}

export interface ICreateProductionTaskState {
  loader: boolean;
  items: IProductionTaskItem[];
  openOrderFilter: boolean;
  getProductionTask: ComputedRef<any>;
  getProductionTaskCount: ComputedRef<number>;
  allCount: number;
  userPositions: IProductionTaskItem[];
  uniqueOperationsMo: IUniqueOperation[];
  uniqueOperationsAss: IUniqueOperation[];
  operations: ComputedRef<IUniqueOperation[]>;
  selectedPositionPO: IProductionTaskItem[];
  productionOperationType: StockOrderType;
  historySearch: IDescriptionFilters | null;
  description: string;
  filterObject: IFilterObjectProdTask | null;
  onlyDeficit: boolean;
  currentPage: number;
  dueDate: Date;
  inModal: boolean;
  isCollapsedMenu: ComputedRef<boolean>;
  isOperationsWithUsers: ComputedRef<boolean>;
  searchStr: string;
}

export interface ICreateProductionTaskStateOptions {
  props: ICreateProductionTask;
  productionOperationType?: StockOrderType;
}

export interface ICreateProductionTaskFunctionsOptions {
  state: ICreateProductionTaskState;
  props: ICreateProductionTask;
  emits: (event: 'unmount-add-position') => void;
}

export interface IMainCreateProductionTaskOptions {
  props: ICreateProductionTask;
  productionOperationType?: StockOrderType;
  emits: (event: 'unmount-add-position') => void;
}

export interface IStepsRef {
  nextStep: () => void;
  prevStep: () => void;
  activeStep: number;
}
