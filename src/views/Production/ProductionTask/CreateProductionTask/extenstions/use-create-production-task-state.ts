import { computed, ComputedRef, reactive } from 'vue';
import { useProductionTaskStore } from '@/stores/production-task';
import { useGlobalStore } from '@/stores/global';
import { StockOrderType } from '@pksep/zod-shared';
import {
  ICreateProductionTaskState,
  ICreateProductionTaskStateOptions,
  IProductionTaskItem,
  IUniqueOperation
} from './interfaces/production-task-interfaces';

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
