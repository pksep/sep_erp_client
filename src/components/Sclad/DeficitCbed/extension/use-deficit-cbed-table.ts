import useCbed from '@/api/cbed';
import { IDeficitCbedTableItem } from '@/components/Sclad/DeficitCbed/interface/interface';
import { IExtenstionOptions } from '@/utils/extensions/interface';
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
    items: IDeficitCbedTableItem[];
  }>({
    searchValue: '',
    page: 0,
    statusWorking: statusWorkingsDeficit.all,
    statudDeficit: enumDeficit.all,
    cbedIds: [],
    shipmentIds: [],
    items: []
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

      return res;
    };

    if (options.decorators.fetch) {
      const res = await options.decorators.fetch(func)();
      return res;
    }

    return await func();
  };

  return {
    state,
    fetchCbedDeficit
  };
};

export default useDeficitCbedTable;
