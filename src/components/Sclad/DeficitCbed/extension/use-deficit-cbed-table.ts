import useCbed from '@/api/cbed';
import { IDeficitCbedItem } from '@/components/Sclad/DeficitCbed/interface/interface';
import { IExtenstionOptions } from '@/utils/extensions/interface';
import { handleScroll } from '@/utils/pagination';
import {
  dateToFormat,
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
    itemsTotalCount: number;
  }>({
    searchValue: '',
    page: 0,
    statusWorking: statusWorkingsDeficit.all,
    statudDeficit: enumDeficit.all,
    cbedIds: [],
    shipmentIds: [],
    items: [],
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

      console.log('res', res);

      state.items = state.items.concat(res.rows.map(getDeficiCbedItem));
      state.itemsTotalCount = res.count;

      return res;
    };

    if (options?.decorators?.fetch) {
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

  const getDeficiCbedItem = (
    cbed: ModelCbed & { myQuantity: number }
  ): IDeficitCbedItem => {
    const statusType: 'green' | 'red' =
      cbed.production_ordered > 0 &&
      cbed.production_ordered + cbed.quantity - cbed.deficit_by_sclad >=
        cbed.min_remaining
        ? 'green'
        : 'red';

    let status: 'Заказано' | 'Не заказано' = 'Не заказано';
    if (statusType === 'green') {
      status = 'Заказано';
    }
    return {
      id: cbed.id,
      name: cbed.name,
      designation: cbed.designation,
      dateByShipment: cbed.actual_shipment.date_shipments
        ? dateToFormat(cbed.actual_shipment.date_shipments)
        : '-',
      dateByUrgency: cbed?.actual_shipment?.date_by_urgency
        ? dateToFormat(cbed.actual_shipment.date_by_urgency)
        : '-',
      attention: cbed.attention,
      discontinued: cbed.discontinued,
      description: cbed.description,
      deficit: cbed.deficit,
      demand: cbed.deficit_by_sclad,
      remaining: cbed.quantity,
      minRemaining: cbed.min_remaining,
      recommendedRemaining: cbed.min_remaining * 3,
      timeNorm: cbed.parametrs[0]?.znach?.toString() || '0',
      qunatity: Number(cbed.myQuantity),
      orderedByProduction: cbed.production_ordered,
      realRemaining:
        cbed.production_ordered + cbed.quantity - cbed.deficit_by_sclad,
      status,
      statusType
    };
  };

  return {
    state,
    fetchCbedDeficit,
    clearPagination,
    callPagination
  };
};

export default useDeficitCbedTable;
