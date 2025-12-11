import { computed } from 'vue';
import { ICreateProductionTaskState } from './use-create-production-task-state';

export const useCreateProductionTaskOperations = (state: ICreateProductionTaskState) => {
  const isOperationsWithUsers = computed(() =>
    state.operations.every(item =>
      item.productionOperatioins?.every(item => item.selectedUsers?.length > 0)
    )
  );

  return {
    isOperationsWithUsers
  };
};