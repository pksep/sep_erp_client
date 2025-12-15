import { computed, ComputedRef, reactive } from 'vue';
import { useProductionTaskStore } from '@/stores/production-task';
import { useGlobalStore } from '@/stores/global';
import { StockOrderType } from '@pksep/zod-shared';
import {
  ICreateProductionTaskState,
  ICreateProductionTaskStateOptions,
  IUniqueOperation
} from '../interfaces/production-task-extenstions';

export const useCreateProductionTaskState = (
  options: ICreateProductionTaskStateOptions
): {
  state: ICreateProductionTaskState;
  getProductionTask: ComputedRef<any>;
  getProductionTaskCount: ComputedRef<number>;
  operations: ComputedRef<IUniqueOperation[]>;
  isOperationsWithUsers: ComputedRef<boolean>;
  isCollapsedMenu: ComputedRef<boolean>;
} => {
  const productionTaskStore = useProductionTaskStore();
  const globalStore = useGlobalStore();

  const state = reactive<ICreateProductionTaskState>({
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
  });

  const getProductionTask = computed(() =>
    state.productionOperationType === StockOrderType.metall
      ? productionTaskStore.getProductionTaskMo
      : productionTaskStore.getProductionTaskAss
  );

  const getProductionTaskCount = computed(() =>
    state.productionOperationType === StockOrderType.metall
      ? productionTaskStore.getProductionTaskMoCount
      : productionTaskStore.getProductionTaskAssCount
  );

  const operations = computed(() =>
    state.productionOperationType === StockOrderType.metall
      ? state.uniqueOperationsMo
      : state.uniqueOperationsAss
  );

  const isOperationsWithUsers = computed(() => {
    const ops =
      state.productionOperationType === StockOrderType.metall
        ? state.uniqueOperationsMo
        : state.uniqueOperationsAss;
    return ops.every(item =>
      item.productionOperatioins?.every(op => op.selectedUsers?.length > 0)
    );
  });

  const isCollapsedMenu = computed(() => globalStore.getCollapsedMenu);

  return {
    state,
    getProductionTask,
    getProductionTaskCount,
    operations,
    isOperationsWithUsers,
    isCollapsedMenu
  };
};
