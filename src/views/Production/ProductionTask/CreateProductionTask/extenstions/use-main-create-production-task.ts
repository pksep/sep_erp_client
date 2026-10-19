import { useCreateProductionTaskState } from './use-create-production-task-state';
import { useCreateProductionTaskFunctions } from './use-create-production-task-functions';
import {
  IMainCreateProductionTaskOptions,
  IMainCreateProductionTaskReturn,
  IProductionTaskItem
} from '../interfaces/production-task-extenstions';

export const useMainCreateProductionTask = (
  options: IMainCreateProductionTaskOptions
): IMainCreateProductionTaskReturn => {
  const { state } = useCreateProductionTaskState({
    props: options.props,
    productionOperationType: options.productionOperationType
  });

  const {
    unmountPosition,
    unmountRefreshFilter,
    handleSearch,
    saveProductionTask,
    createProductionTask,
    addingProductionTask,
    refreshSelectedOperations,
    updateOperationList: originalUpdateOperationList,
    clearAllState,
    handleSwitch,
    arrayByWorkType
  } = useCreateProductionTaskFunctions({
    state,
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

  return {
    state,
    unmountPosition,
    handleAddPositions: enhancedHandleAddPositions,
    deletePosition: enhancedDeletePosition,
    unmountRefreshFilter,
    handleSearch,
    saveProductionTask,
    createProductionTask,
    addingProductionTask,
    refreshSelectedOperations,
    updateOperationList,
    clearAllState,
    handleSwitch,
    arrayByWorkType
  };
};
