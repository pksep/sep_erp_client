import { IOptionsUseActionTable } from '@/extensions/actions/interface';
import { useActionsStore } from '@/stores/actions';
import ActionsByParamDto from '@/stores/dto/actions/actions-by-param.dto';
import { getUTCDate } from '@/utils/date/get-utc-date';
import { handleScroll } from '@/utils/pagination';
import { ActionWithParsedTextType } from '@sep-erp-server/zod-shared';
import { storeToRefs } from 'pinia';
import { IRangeForDatePicker } from 'sep-yui';
import { reactive, ref } from 'vue';

const useActionTable = (options?: IOptionsUseActionTable) => {
  const actionStore = useActionsStore();
  const { getActions, getActionsCount } = storeToRefs(actionStore);
  const searchString = ref<string>('');
  const state = reactive<{
    isScrolling: boolean;
    page: number;
    rangeDate: IRangeForDatePicker;
    actions: ActionWithParsedTextType[];
    count: number;
  }>({
    isScrolling: false,
    page: 0,
    count: 0,
    rangeDate: null,
    actions: []
  });

  const fetchActions = async (data: ActionsByParamDto): Promise<void> => {
    if (data.rangeDate) {
      state.rangeDate = {
        start:
          data.rangeDate?.start !== null
            ? getUTCDate(data.rangeDate.start)
            : getUTCDate(new Date(0)),
        end:
          data.rangeDate?.end !== null ? data.rangeDate?.end : new Date(8.64e15)
      };
    }

    const res = await actionStore.fetchActionsByObject({
      typeObject: data.type_object,
      offset: state.page,
      idObject: data.id_object,
      operationId: data.operationId,
      responsibleId: data.responsible_id,
      searchString: data.searchString || searchString.value,
      rangeDate: state.rangeDate || options.dateRange
    });

    state.actions = [...state.actions, ...res.rows];
    state.count = res.count;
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
      itemsCount: state.count,
      itemsLength: getActions.value.length,
      state,
      scrollElement: '.table-action__table'
    });

    if (options.loader) options.loader = false;
  };

  const clearActions = (): void => {
    state.page = 0;
    state.actions = [];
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
    callPagination
  };
};

export default useActionTable;
