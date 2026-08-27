import { reactive } from 'vue';
import {
  copyObject,
  ProductionTaskDeficitFilterEnum,
  StockOrderType
} from '@pksep/zod-shared';
import {
  ICreateProductionTaskState,
  ICreateProductionTaskStateOptions
} from '../interfaces/production-task-extenstions';
import { CreateProductionTaskMode } from '../interfaces/interface';

export const useCreateProductionTaskState = (
  options: ICreateProductionTaskStateOptions
): {
  state: ICreateProductionTaskState;
} => {
  // Режим декомпозиции получает позиции от родительского ПЗ и не загружает план.
  const isDecomposition =
    options.props.mode === CreateProductionTaskMode.decomposition;

  const state = reactive<ICreateProductionTaskState>({
    loader: false,
    isLoading: !isDecomposition,
    isPaginating: false,
    isErrorFetch: false,
    items: isDecomposition
      ? copyObject(options.props.decompositionPositions || [])
      : [],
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
    inModal:
      Boolean(options.props.productionTaskId) ||
      options.props.mode === CreateProductionTaskMode.decomposition,
    searchStr: '',
    readinesstoComplectationIds: [],
    countReadinessToComplectation: 0,
    isFectching: false,
    deficitFilter: ProductionTaskDeficitFilterEnum.all
  });

  return {
    state
  };
};
