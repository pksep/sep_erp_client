import { computed, ComputedRef, reactive } from 'vue';
import { useProductionTaskStore } from '@/stores/production-task';
import { useGlobalStore } from '@/stores/global';
import {
  IFilterObjectProdTask,
  IDescriptionFilters
} from '@/views/Production/ProductionTask/CreateProductionTask/interfaces/interface';
import { StockOrderType } from '@pksep/zod-shared';
import { ICreateProductionTask } from '@/views/Production/ProductionTask/CreateProductionTask/interfaces/interface';

export interface ICreateProductionTaskState {
  loader: boolean;
  items: any[];
  openOrderFilter: boolean;
  getProductionTask: ComputedRef<any>;
  getProductionTaskCount: ComputedRef<any>;
  allCount: number;
  userPositions: any[];
  uniqueOperationsMo: any[];
  uniqueOperationsAss: any[];
  operations: ComputedRef<any[]>;
  selectedPositionPO: any[];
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
}

export interface ICreateProductionTaskStateOptions {
  props: ICreateProductionTask;
  productionOperationType?: StockOrderType;
}

export const useCreateProductionTaskState = (
  options: ICreateProductionTaskStateOptions
) => {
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
    inModal: !!options.props.productionTaskId
  });

  (state as any).getProductionTask = computed(() =>
    state.productionOperationType === StockOrderType.metall
      ? productionTaskStore.getProductionTaskMo
      : productionTaskStore.getProductionTaskAss
  );

  (state as any).getProductionTaskCount = computed(() =>
    state.productionOperationType === StockOrderType.metall
      ? productionTaskStore.getProductionTaskMoCount
      : productionTaskStore.getProductionTaskAssCount
  );

  (state as any).operations = computed(() =>
    state.productionOperationType === StockOrderType.metall
      ? state.uniqueOperationsMo
      : state.uniqueOperationsAss
  );

  (state as any).isOperationsWithUsers = computed(() => {
    const fullState = state as ICreateProductionTaskState;
    return fullState.operations.value.every(item =>
      item.productionOperatioins?.every(op => op.selectedUsers?.length > 0)
    );
  });

  (state as any).isCollapsedMenu = computed(() => globalStore.getCollapsedMenu);

  return {
    state: state as ICreateProductionTaskState,
    productionTaskStore,
    globalStore
  };
};
