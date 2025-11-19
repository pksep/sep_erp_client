import useCbed from '@/api/cbed';
import { IDeficitCbedItem } from '@/components/Sclad/DeficitCbed/interface/interface';
import { IExtenstionOptions } from '@/utils/extensions/interface';
import { handleScroll } from '@/utils/pagination';
import {
  enumDeficit,
  IResponseRowsPagination,
  ModelCbed,
  statusWorkingsDeficit
} from '@pksep/zod-shared';
import { reactive } from 'vue';

const useDeficitCbedTable = (options?: IExtenstionOptions) => {
  const { fetchPaginateDeficit } = useCbed();

  const state = reactive<{
    searchValue: string;
    page: number;
    statusWorking: statusWorkingsDeficit;
    statudDeficit: enumDeficit;
    cbedIds: number[];
    shipmentIds: number[];
    items: IDeficitCbedItem[];
    originItems: ModelCbed[];
    itemsTotalCount: number;
  }>({
    searchValue: '',
    page: 0,
    statusWorking: statusWorkingsDeficit.all,
    statudDeficit: enumDeficit.all,
    cbedIds: [],
    shipmentIds: [],
    items: [],
    originItems: [],
    itemsTotalCount: 0
  });

  const fetchCbedDeficit = async (): Promise<
    IResponseRowsPagination<ModelCbed>
  > => {
    const func = async (): Promise<IResponseRowsPagination<ModelCbed>> => {
      const res = await fetchPaginateDeficit({
        statusWorking: state.statusWorking,
        statusDeficit: state.statudDeficit,
        cbedIds: state.cbedIds,
        shipmentIds: state.shipmentIds,
        searchString: state.searchValue,
        page: state.page
      });

      state.originItems = state.originItems.concat(res.rows);
      state.itemsTotalCount = res.count;

      return res;
    };

    if (options.decorators.fetch) {
      const res = await options.decorators.fetch(func)();
      return res;
    }

    return await func();
  };

  const paginationFetch = async (): Promise<void> => {
    state.page = state.page + 1;

    await fetchCbedDeficit();
  };

  const clearPagination = (): void => {
    const func = (): void => {
      state.page = 0;
      state.originItems = [];
      state.items = [];
      state.itemsTotalCount = 0;
    };

    if (options?.decorators?.clearPagination) {
      options.decorators.clearPagination(func)();
      return;
    }

    func();
  };

  const callPagination = (event: Event) => {
    handleScroll({
      event,
      fetchFunction: paginationFetch,
      itemsCount: state.itemsTotalCount,
      itemsLength: state.items.length,
      state: state,
      scrollElement: '.scroll-wrapper__slot'
    });
  };

  return {
    state,
    fetchCbedDeficit,
    clearPagination,
    callPagination
  };
};

export default useDeficitCbedTable;
