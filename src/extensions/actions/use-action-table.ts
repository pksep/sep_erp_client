import { IOptionsUseActionTable } from '@/extensions/actions/interface';
import { useActionsStore } from '@/stores/actions';
import ActionsByParamDto from '@/stores/dto/actions/actions-by-param.dto';
import { handleScroll } from '@/utils/pagination';
import { storeToRefs } from 'pinia';
import { IRangeForDatePicker } from 'sep-yui';
import { reactive, ref } from 'vue';

const useActionTable = (options?: IOptionsUseActionTable) => {
  const actionStore = useActionsStore();
  const { getActions, getActionsCount } = storeToRefs(actionStore);
  const searchString = ref<string>('');
  const state = reactive<{ isScrolling: boolean; page: number }>({
    isScrolling: false,
    page: 0
  });
  const rangeDate = ref<IRangeForDatePicker>({
    start: options.dateRange.start,
    end: options.dateRange.end
  });

  const fetchActions = async (data: ActionsByParamDto): Promise<void> => {
    await actionStore.fetchActionsByObject({
      type_object: data.type_object,
      offset: state.page,
      id_object: data.id_object,
      operationId: data.operationId,
      responsible_id: data.responsible_id,
      searchString: data.searchString || searchString.value,
      rangeDate: rangeDate.value
    });
  };

  const paginationFetch = async (data: ActionsByParamDto) => {
    state.page += 1;
    await fetchActions(data);
  };

  const callPagination = (event: Event, data: ActionsByParamDto): void => {
    if (options.loader) options.loader = true;

    handleScroll({
      event,
      fetchFunction: paginationFetch.bind(null, data),
      itemsCount: getActionsCount.value,
      itemsLength: getActions.value.length,
      state,
      scrollElement: '.table-action__table'
    });

    if (options.loader) options.loader = false;
  };

  const clearActions = (): void => {
    state.page = 0;
    actionStore.clearAllActions();
  };

  return {
    getActions,
    getActionsCount,
    state,
    fetchActions,
    paginationFetch,
    clearActions,
    searchString,
    callPagination,
    rangeDate
  };
};

export default useActionTable;
