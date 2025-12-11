import { computed, reactive } from 'vue';
import { useProductionTaskStore } from '@/stores/production-task';
import { useGlobalStore } from '@/stores/global';
import { IFilterObjectProdTask, IDescriptionFilters } from '@/views/Production/ProductionTask/CreateProductionTask/interfaces/interface';
import { StockOrderType } from '@pksep/zod-shared';
import { ICreateProductionTask } from '@/views/Production/ProductionTask/CreateProductionTask/interfaces/interface';

export interface ICreateProductionTaskState {
  loader: boolean;
  items: any[];
  openOrderFilter: boolean;
  getProductionTask: any;
  getProductionTaskCount: any;
  allCount: number;
  userPositions: any[];
  uniqueOperationsMo: any[];
  uniqueOperationsAss: any[];
  operations: any[];
  selectedPositionPO: any[];
  productionOperationType: StockOrderType;
  historySearch: IDescriptionFilters | null;
  description: string;
  filterObject: IFilterObjectProdTask | null;
  onlyDeficit: boolean;
  currentPage: number;
  dueDate: Date;
  isOperationsWithUsers: boolean;
  inModal: boolean;
  isCollapsedMenu: boolean;
}

export interface ICreateProductionTaskStateOptions {
  props: ICreateProductionTask;
  productionOperationType?: StockOrderType;
}

export const useCreateProductionTaskState = (options: ICreateProductionTaskStateOptions) => {
  const productionTaskStore = useProductionTaskStore();
  const globalStore = useGlobalStore();

  const state = reactive<ICreateProductionTaskState>({
    loader: true,
    items: [],
    openOrderFilter: false,
    getProductionTask: computed(() =>
      state.productionOperationType === StockOrderType.metall
        ? productionTaskStore.getProductionTaskMo
        : productionTaskStore.getProductionTaskAss
    ),
    getProductionTaskCount: computed(() =>
      state.productionOperationType === StockOrderType.metall
        ? productionTaskStore.getProductionTaskMoCount
        : productionTaskStore.getProductionTaskAssCount
    ),
    allCount: 0,
    userPositions: [],
    uniqueOperationsMo: [],
    uniqueOperationsAss: [],
    operations: computed(() =>
      state.productionOperationType === StockOrderType.metall
        ? state.uniqueOperationsMo
        : state.uniqueOperationsAss
    ),
    selectedPositionPO: [],
    productionOperationType: (options.props.productionOperationType || options.productionOperationType) as StockOrderType,
    historySearch: null,
    description: '',
    filterObject: null,
    onlyDeficit: false,
    currentPage: 0,
    dueDate: new Date(),
    isOperationsWithUsers: computed(() =>
      state.operations.every(item =>
        item.productionOperatioins.every(item => item.selectedUsers.length > 0)
      )
    ),
    inModal: !!options.props.productionTaskId,
    isCollapsedMenu: computed(() => globalStore.getCollapsedMenu)
  });

  return { state, productionTaskStore, globalStore };
};