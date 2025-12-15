import { computed, ComputedRef, reactive } from 'vue';
import { useProductionTaskStore } from '@/stores/production-task';
import { useGlobalStore } from '@/stores/global';
import {
  IFilterObjectProdTask,
  IDescriptionFilters,
  ICreateProductionTask
} from '@/views/Production/ProductionTask/CreateProductionTask/interfaces/interface';
import { StockOrderType } from '@pksep/zod-shared';

interface IProductionTaskItem {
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

interface IUniqueOperation {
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

export const useCreateProductionTaskState = (
  options: ICreateProductionTaskStateOptions
): {
  state: ICreateProductionTaskState;
  operations: ComputedRef<IUniqueOperation[]>;
} => {
  const productionTaskStore = useProductionTaskStore();
  const globalStore = useGlobalStore();

  const state = reactive<
    Omit<
      ICreateProductionTaskState,
      | 'getProductionTask'
      | 'getProductionTaskCount'
      | 'operations'
      | 'isOperationsWithUsers'
      | 'isCollapsedMenu'
    >
  >({
    loader: true,
    items: [],
    openOrderFilter: false,
    allCount: 0,
    userPositions: [],
    uniqueOperationsMo: [],
    uniqueOperationsAss: [],
    selectedPositionPO: [],
    productionOperationType: (options.props.productionOperationType ||
      options.productionOperationType) as StockOrderType,
    historySearch: null,
    description: '',
    filterObject: null,
    onlyDeficit: false,
    currentPage: 0,
    dueDate: new Date(),
    inModal: !!options.props.productionTaskId,
    searchStr: ''
  }) as ICreateProductionTaskState;

  // Properly type the computed properties
  Object.defineProperties(state, {
    getProductionTask: {
      value: computed(() =>
        state.productionOperationType === StockOrderType.metall
          ? productionTaskStore.getProductionTaskMo
          : productionTaskStore.getProductionTaskAss
      ),
      writable: false,
      enumerable: true,
      configurable: true
    },
    getProductionTaskCount: {
      value: computed(() =>
        state.productionOperationType === StockOrderType.metall
          ? productionTaskStore.getProductionTaskMoCount
          : productionTaskStore.getProductionTaskAssCount
      ),
      writable: false,
      enumerable: true,
      configurable: true
    },
    isOperationsWithUsers: {
      value: computed(() => {
        const ops =
          state.productionOperationType === StockOrderType.metall
            ? state.uniqueOperationsMo
            : state.uniqueOperationsAss;
        return ops.every(item =>
          item.productionOperatioins?.every(op => op.selectedUsers?.length > 0)
        );
      }),
      writable: false,
      enumerable: true,
      configurable: true
    },
    isCollapsedMenu: {
      value: computed(() => globalStore.getCollapsedMenu),
      writable: false,
      enumerable: true,
      configurable: true
    }
  });

  const operations = computed(() =>
    state.productionOperationType === StockOrderType.metall
      ? state.uniqueOperationsMo
      : state.uniqueOperationsAss
  );

  return {
    state,
    operations
  };
};
