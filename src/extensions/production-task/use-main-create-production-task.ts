import { ref } from 'vue';
import { ICreateProductionTask } from '@/views/Production/ProductionTask/CreateProductionTask/interfaces/interface';
import { useCreateProductionTaskState } from './use-create-production-task-state';
import { useCreateProductionTaskFunctions } from './use-create-production-task-functions';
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

export const useMainCreateProductionTask = (
  options: IMainCreateProductionTaskOptions
) => {
  const { state, productionTaskStore, globalStore } =
    useCreateProductionTaskState({
      props: options.props,
      productionOperationType: options.productionOperationType
    });

  const {
    unmountPosition,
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
  });

  const updateOperationList = (): void => {
    originalUpdateOperationList();
  };

  const enhancedHandleAddPositions = (): void => {
    state.selectedPositionPO = state.selectedPositionPO.concat(
      state.items.filter(item => item.isSelected)
    );
    state.items = state.items.map(item => ({ ...item, isSelected: false }));
  };

  const enhancedDeletePosition = (selectedItems: any[]): void => {
    state.selectedPositionPO = selectedItems.filter(item => item.isSelected);
  };

  const stepsRef = ref<IStepsRef | null>(null);

  return {
    state,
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
