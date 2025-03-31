import { useActionsStore } from '@/stores/actions';
import ActionsByParamDto from '@/stores/dto/actions/actions-by-param.dto';
import { storeToRefs } from 'pinia';
import { reactive, ref } from 'vue';

const useActionTable = () => {
  const actionStore = useActionsStore();
  const { getActions, getActionsCount } = storeToRefs(actionStore);
  const state = reactive<{ isScrolling: boolean }>({
    isScrolling: true
  });

  const page = ref<number>(0);

  const fetchActions = async (data: ActionsByParamDto): Promise<void> => {
    await actionStore.fetchActionsByObject(data);
  };

  const paginationFetch = async (data: ActionsByParamDto) => {
    page.value += 1;
    await fetchActions(data);
  };

  const clearActions = (): void => actionStore.clearAllActions();

  return {
    getActions,
    getActionsCount,
    state,
    page,
    fetchActions,
    paginationFetch,
    clearActions
  };
};

export default useActionTable;
