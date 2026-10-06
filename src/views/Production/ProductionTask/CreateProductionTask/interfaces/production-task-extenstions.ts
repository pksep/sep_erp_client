import {
  ProductionTaskDecompositionAssignmentZodType,
  ProductionTaskDeficitFilterEnum,
  OrdersSummaryByEntityRowZodType,
  ModelDetal,
  ModelProduct,
  StockOrderType
} from '@pksep/zod-shared';
import { IParallelAssignmentDraft } from '../../interfaces/parallel-assignment';
import {
  IFilterObjectProdTask,
  IDescriptionFilters,
  ICreateProductionTask
} from '@/views/Production/ProductionTask/CreateProductionTask/interfaces/interface';

export type IProductionTaskItem = Partial<
  Pick<
    OrdersSummaryByEntityRowZodType,
    | 'productionTaskId'
    | 'parentProductionTaskId'
    | 'subtaskNumber'
    | 'subtaskOrder'
  >
> & {
  [key: string]: any;
  isSelected?: boolean;
  id?: number;
  myQuantity?: number;
  typeIzd?: string;
  entity?: Partial<
    Pick<
      ModelDetal,
      | 'id'
      | 'name'
      | 'designation'
      | 'ava_path'
      | 'attention'
      | 'description'
      | 'discontinued'
    >
  > &
    Partial<Pick<ModelProduct, 'articl'>> & {
      techProcesses?: {
        operations?: any[];
      };
    };
  selectedUsers?: number[];
  selectedEquipments?: number[];
  extraAssignments?: IParallelAssignmentDraft[];
  productionOperationPosId?: number;
  decompositionOperationAssignments?: Record<
    number,
    ProductionTaskDecompositionAssignmentZodType
  >;
};

export interface IUniqueOperation {
  tOperationId: number;
  counts: number;
  productionOperatioins: IProductionTaskItem[];
  [key: string]: any;
}

export interface ICreateProductionTaskState {
  loader: boolean;
  isLoading: boolean;
  isPaginating: boolean;
  isErrorFetch: boolean;
  isFectching: boolean;
  items: IProductionTaskItem[];
  openOrderFilter: boolean;
  allCount: number;
  userPositions: IProductionTaskItem[];
  uniqueOperationsMo: IUniqueOperation[];
  uniqueOperationsAss: IUniqueOperation[];
  selectedPositionPO: IProductionTaskItem[];
  productionOperationType: StockOrderType;
  historySearch: IDescriptionFilters | null;
  description: string;
  filterObject: IFilterObjectProdTask | null;
  onlyDeficit: boolean;
  currentPage: number;
  dueDate: Date;
  inModal: boolean;
  searchStr: string;
  readinesstoComplectationIds: number[];
  countReadinessToComplectation?: number;
  deficitFilter: ProductionTaskDeficitFilterEnum;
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

export interface IMainCreateProductionTaskReturn {
  state: ICreateProductionTaskState;
  unmountPosition: (selectedItems: IProductionTaskItem[]) => void;
  handleAddPositions: () => void;
  deletePosition: (selectedItems: IProductionTaskItem[]) => void;
  unmountOpenOrderFilter: (open: boolean) => void;
  unmountRefreshFilter: (
    filters: IFilterObjectProdTask,
    newPage?: number
  ) => Promise<void>;
  handleSearch: (searchStr: string) => Promise<void>;
  saveProductionTask: (isNew?: boolean, operations?: any) => Promise<boolean>;
  createProductionTask: (operations) => Promise<boolean>;
  addingProductionTask: (operations) => Promise<boolean>;
  updateOperationList: () => void;
  clearAllState: () => void;
  handleSwitch: ({ index }: { index: number }) => Promise<void>;
  arrayByWorkType: (typeWork: StockOrderType) => IUniqueOperation[];
}

export interface IStepsRef {
  nextStep: () => void;
  prevStep: () => void;
  activeStep: number;
}
