import { ref, computed } from 'vue';
import { ICreateProductionTask } from '@/views/Production/ProductionTask/CreateProductionTask/interfaces/interface';
import { ICreateProductionTaskStateOptions, useCreateProductionTaskState } from './use-create-production-task-state';
import { ICreateProductionTaskFunctionsOptions, useCreateProductionTaskFunctions } from './use-create-production-task-functions';
import { useCreateProductionTaskOperations } from './use-create-production-task-operations';
import { StockOrderType } from '@pksep/zod-shared';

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

export const useMainCreateProductionTask = (options: IMainCreateProductionTaskOptions) => {
  // State composable
  const { state, productionTaskStore, globalStore } = useCreateProductionTaskState({
    props: options.props,
    productionOperationType: options.productionOperationType
  } as ICreateProductionTaskStateOptions);

  // Operations composable
  const operationsComputed = useCreateProductionTaskOperations(state);

  // Functions composable
  const {
    unmountPosition,
    handleAddPositions,
    deletePosition,
    unmountOpenOrderFilter,
    unmountRefreshFilter,
    handleSearch,
    saveProductionTask,
    createProductionTask,
    addingProductionTask,
    updateOperationList: originalUpdateOperationList,
    clearAllState,
    handleSwitch,
    arrayByWorkType
  } = useCreateProductionTaskFunctions({
    state,
    productionTaskStore,
    props: options.props,
    emits: options.emits
  } as ICreateProductionTaskFunctionsOptions);

  // Enhanced updateOperationList that handles navigation
  const updateOperationList = (): void => {
    originalUpdateOperationList();
  };

  // Enhanced handleAddPositions that handles navigation
  const enhancedHandleAddPositions = (): void => {
    state.selectedPositionPO = state.selectedPositionPO.concat(
      state.items.filter(item => item.isSelected)
    );
    state.items = state.items.map(item => ({ ...item, isSelected: false }));
  };

  // Enhanced deletePosition that handles navigation
  const enhancedDeletePosition = (selectedItems: any[]): void => {
    state.selectedPositionPO = selectedItems.filter(item => item.isSelected);
  };

  // Steps reference - this needs to be managed in the component since it references the DOM element
  const stepsRef = ref<IStepsRef | null>(null);

  // Return enhanced functions with navigation capabilities
  return {
    state,
    isOperationsWithUsers: operationsComputed.isOperationsWithUsers,
    unmountPosition,
    handleAddPositions: enhancedHandleAddPositions,
    deletePosition: enhancedDeletePosition,
    unmountOpenOrderFilter,
    unmountRefreshFilter,
    handleSearch,
    saveProductionTask,
    createProductionTask,
    addingProductionTask,
    updateOperationList,
    clearAllState,
    handleSwitch,
    arrayByWorkType,
    stepsRef,
    productionTaskStore,
    globalStore
  };
};