import { IOptionsUseActionTable } from '@/extensions/actions/interface';
import { useActionsStore } from '@/stores/actions';
import ActionsByParamDto from '@/stores/dto/actions/actions-by-param.dto';
import { handleScroll } from '@/utils/pagination';
import { storeToRefs } from 'pinia';
import { reactive, ref } from 'vue';

const useActionTable = (options?: IOptionsUseActionTable) => {
  const actionStore = useActionsStore();
  const { getActions, getActionsCount } = storeToRefs(actionStore);
  const searchString = ref<string>('');
  const state = reactive<{ isScrolling: boolean }>({
    isScrolling: false
  });
  const rangeDate = ref<{
    start: Date;
    end: Date;
  }>({
    start: options.dateRange.start || new Date(),
    end: options.dateRange.end || new Date()
  });

  const page = ref<number>(0);

  const fetchActions = async (data: ActionsByParamDto): Promise<void> => {
    await actionStore.fetchActionsByObject({
      type_object: data.type_object,
      offset: data.offset || page.value,
      id_object: data.id_object,
      operationId: data.operationId,
      responsible_id: data.responsible_id,
      searchString: data.searchString || searchString.value,
      rangeDate: data.rangeDate || rangeDate.value
    });
  };

  const paginationFetch = async (data: ActionsByParamDto) => {
    page.value += 1;
    await fetchActions(data);
  };

  const callPagination = async (
    event: Event,
    data: ActionsByParamDto
  ): Promise<void> => {
    if (options.loader) options.loader.value = true;
    await handleScroll({
      event,
      fetchFunction: paginationFetch.bind(null, data),
      filesCount: getActionsCount.value,
      allFilesLength: getActions.value.length,
      state,
      scrollElement: '.scroll-wrapper__slot',
      el: document
    });
    if (options.loader) options.loader.value = false;
  };

  const clearActions = (): void => {
    page.value = 0;
    actionStore.clearAllActions();
  };

  return {
    getActions,
    getActionsCount,
    state,
    page,
    fetchActions,
    paginationFetch,
    clearActions,
    searchString,
    callPagination,
    rangeDate
  };
};

export default useActionTable;
