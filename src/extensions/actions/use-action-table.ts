import { IOptionsUseActionTable } from '@/extensions/actions/interface';
import { handleScroll } from '@/utils/pagination';
import { reactive, ref } from 'vue';
import { getTimeForRequest } from '@/utils/date/default-date';
import {
  ActionsByParamDtoZodType,
  ActionWithParsedTextType
} from '@pksep/zod-shared';
import useActions from '@/api/actions';
import { IRangeForDatePicker } from '@pksep/yui';

const useActionTable = (options?: IOptionsUseActionTable) => {
  const { fetchActionsByObject } = useActions();
  const searchString = ref<string>('');
  const state = reactive<{
    isScrolling: boolean;
    page: number;
    actions: ActionWithParsedTextType[];
    count: number;
  }>({
    isScrolling: false,
    page: 0,
    actions: [],
    count: 0
  });

  const fetchActions = async (
    data: ActionsByParamDtoZodType
  ): Promise<void> => {
    const res = await fetchActionsByObject({
      typeObject: data.typeObject,
      offset: state.page,
      idObject: data.idObject,
      operationId: data.operationId,
      relativeActionType: data.relativeActionType,
      responsibleId: data.responsibleId,
      searchString: data.searchString || searchString.value,
      rangeDate: getTimeForRequest(data.rangeDate as IRangeForDatePicker)
    });

    state.actions = [...state.actions, ...res.rows];
    state.count = res.count;
  };

  const paginationFetch = async (data: ActionsByParamDtoZodType) => {
    state.page += 1;
    await fetchActions(data);
  };

  const callPagination = (
    event: Event,
    data: ActionsByParamDtoZodType
  ): void => {
    if (options.loader) options.loader = true;

    handleScroll({
      event,
      fetchFunction: paginationFetch.bind(null, data),
      itemsCount: state.count,
      itemsLength: state.actions.length,
      state,
      scrollElement: '.table-action__table'
    });

    if (options.loader) options.loader = false;
  };

  const clearActions = (): void => {
    state.page = 0;
    state.actions = [];
    state.count = 0;
  };

  return {
    state,
    fetchActions,
    paginationFetch,
    clearActions,
    searchString,
    callPagination
  };
};

export default useActionTable;
