import { ref } from 'vue';
import { useCreateProductionTaskState } from './use-create-production-task-state';
import { useCreateProductionTaskFunctions } from './use-create-production-task-functions';
import {
  IMainCreateProductionTaskOptions,
  IMainCreateProductionTaskReturn,
  IStepsRef,
  IProductionTaskItem
} from '../interfaces/production-task-extenstions';

export const useMainCreateProductionTask = (
  options: IMainCreateProductionTaskOptions
): IMainCreateProductionTaskReturn => {
  const {
    state,
    getProductionTask,
    getProductionTaskCount,
    operations,
    isOperationsWithUsers,
    isCollapsedMenu
  } = useCreateProductionTaskState({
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
    getProductionTask,
    getProductionTaskCount,
    operations,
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

  const enhancedDeletePosition = (
    selectedItems: IProductionTaskItem[]
  ): void => {
    state.selectedPositionPO = selectedItems.filter(item => item.isSelected);
  };

  const stepsRef = ref<IStepsRef | null>(null);

  return {
    state,
    operations,
    getProductionTask,
    getProductionTaskCount,
    isOperationsWithUsers,
    isCollapsedMenu,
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
    stepsRef
  };
};
