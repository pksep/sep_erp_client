import useCbed from '@/api/cbed';
import { IDeficitCbedItem } from '@/components/Sclad/DeficitCbed/interface/interface';
import useFilters from '@/extensions/filters/use-filter';
import { IExtenstionOptions } from '@/utils/extensions/interface';
import { handleScroll } from '@/utils/pagination';
import { getTimeFromHour } from '@/utils/time';
import {
  dateToFormat,
  enumDeficit,
  IResponseRowsPagination,
  ModelCbed,
  ModelStockOrder,
  ModelStockOrderItem,
  moreMinusNum,
  statusWorkingsDeficit
} from '@pksep/zod-shared';
import { nextTick, reactive, watch } from 'vue';

const useDeficitCbedTable = (
  options?: IExtenstionOptions & {
    filters?: {
      searchValue?: string;
      statusWorking?: statusWorkingsDeficit;
      statusDeficit?: enumDeficit;
    };
  }
) => {
  const { fetchPaginateDeficit } = useCbed();
  const { setQueries } = useFilters();

  const state = reactive<{
    searchValue: string;
    page: number;
    statusWorking: statusWorkingsDeficit;
    statudDeficit: enumDeficit;
    cbedIds: number[];
    shipmentIds: number[];
    items: IDeficitCbedItem[];
    itemsTotalCount: number;
    isCanFetch: boolean;
  }>({
    searchValue: options?.filters?.searchValue || '',
    page: 0,
    statusWorking: options?.filters?.statusWorking || statusWorkingsDeficit.all,
    statudDeficit: options?.filters?.statusDeficit || enumDeficit.all,
    cbedIds: [],
    shipmentIds: [],
    items: [],
    itemsTotalCount: 0,
    isCanFetch: false
  });

  const unmountSearch = (value: string): void => {
    state.searchValue = value;
  };

  const unmountPaginate = async (value: boolean): Promise<void> => {
    if (!state.isCanFetch || !value) return;
    state.isCanFetch = false;
    await paginationFetch();
  };

  watch(
    () => state.searchValue,
    async () => {
      setPath();
      if (!state.isCanFetch) return;
      clearPagination();
      await fetchCbedDeficit();
    }
  );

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

      state.items = state.items.concat(res.rows.map(getDeficiCbedItem));
      state.itemsTotalCount = res.count;

      nextTick(() => {
        state.isCanFetch = true;
      });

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

  const callPagination = (event: Event): void => {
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
      dateByShipment: cbed.actual_shipment?.date_shipments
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
      timeNorm: cbed.parametrs[0]?.znach
        ? getTimeFromHour(+cbed.parametrs[0]?.znach)
        : '0 / 0',
      myQuantity: Number(cbed.myQuantity),
      orderedByProduction: cbed.production_ordered,
      realRemaining:
        cbed.production_ordered + cbed.quantity - cbed.deficit_by_sclad,
      status,
      statusType,
      shipmentsCount: cbed.shipments_kolvo,
      listCbed: cbed.listCbed
    };
  };

  const setCbedById = (cbed: IDeficitCbedItem): void => {
    const item = state.items.find(item => item.id === cbed.id);

    if (item) {
      Object.assign(item, cbed);
    }
  };

  /**
   * Изменяем количество "реального остатка" и "заказано на приозводстве"
   * @param id
   * @param minusValue
   */
  const changeMyQuantity = (
    id: number,
    minusValue: number,
    isChild: boolean = false
  ): void => {
    const item = state.items.find(item => item.id === id);

    if (!isChild) {
      item.myQuantity = moreMinusNum(item.myQuantity - minusValue);
      item.orderedByProduction = item.orderedByProduction + minusValue;
    } else {
      item.deficit = item.deficit - minusValue;
      item.demand = item.demand + minusValue;
    }

    item.realRemaining =
      item.orderedByProduction + item.remaining - item.demand;

    const statusType: 'green' | 'red' =
      item.orderedByProduction > 0 &&
      item.orderedByProduction + item.remaining - item.demand >=
        item.minRemaining
        ? 'green'
        : 'red';

    let status: 'Заказано' | 'Не заказано' = 'Не заказано';
    if (statusType === 'green') {
      status = 'Заказано';
    }

    item.status = status;
    item.statusType = statusType;

    for (const childrenCbed of item.listCbed) {
      const childrenItem = state.items.find(
        item => item.id === childrenCbed.id
      );

      if (!childrenItem) {
        continue;
      }

      const value = minusValue * childrenCbed.quantity;

      changeMyQuantity(childrenItem.id, value, true);
    }

    setCbedById(item);
  };

  /**
   * Обрабатывает перенос заказа склада в архив
   * @param item
   */
  const unmountDeleteStockOrder = (item: ModelStockOrder): void => {
    const unfinishedStockOrderItems = item.items.filter(item => !item.ban);

    unfinishedStockOrderItems.forEach(orderItem => {
      unmountDeleteStockOrderItem(orderItem);
    });
  };

  /**
   * Обрабатывает перенос в архив элемента заказа склада
   * @param stockOrderItem
   */
  const unmountDeleteStockOrderItem = (
    stockOrderItem: ModelStockOrderItem
  ): void => {
    const value = -stockOrderItem.count_shipments;

    changeMyQuantity(stockOrderItem.cbed_id, value);
  };

  /**
   * Обрабатывает изменения элемента заказа склада
   * @param newItem
   * @param oldItem
   */
  const unmountChangeStockOrderItem = (
    newItem: ModelStockOrderItem,
    oldItem: ModelStockOrderItem
  ): void => {
    console.log('unmountChangeStockOrderItem', newItem, oldItem);

    const value = newItem.count_shipments - oldItem.count_shipments;
    changeMyQuantity(newItem.cbed_id, value);
  };

  const setPath = (): void => {
    setQueries({
      q: state.searchValue,
      statusDeficit: state.statudDeficit,
      statusWorking: state.statusWorking
    });
  };

  return {
    state,
    fetchCbedDeficit,
    clearPagination,
    callPagination,
    unmountSearch,
    unmountPaginate,
    changeMyQuantity,
    unmountChangeStockOrderItem,
    unmountDeleteStockOrderItem,
    unmountDeleteStockOrder
  };
};

export default useDeficitCbedTable;
