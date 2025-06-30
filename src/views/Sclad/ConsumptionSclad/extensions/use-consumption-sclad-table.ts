import useCalendar from '@/extensions/use-calendar';
import { useExpenditureStore } from '@/stores/expenditure';
import { IExtenstionOptions } from '@/utils/extensions/interface';
import { handleScroll } from '@/utils/pagination';
import { EnumConsumptionOrder } from '@/views/Sclad/ConsumptionSclad/enum/enum';
import { IConsumptionOrder } from '@/views/Sclad/ConsumptionSclad/interfaces/interface';
import {
  dateToFormat,
  ModelCompany,
  ModelDocuments,
  ModelExpenditureConsumption
} from '@sep-erp-server/zod-shared';
import { storeToRefs } from 'pinia';
import { reactive } from 'vue';

const useConsumptionScladTable = (options?: IExtenstionOptions) => {
  const useExpentiture = useExpenditureStore();

  const { getExpenditures, getExpendituresCount } = storeToRefs(useExpentiture);

  const { range, handleChange: handleRange } = useCalendar({
    defaultRange: {
      start: new Date(),
      end: new Date()
    }
  });

  const state = reactive<{
    isScrolling: boolean;
    page: number;
    searchString: string;
    consumer: ModelCompany | null;
  }>({
    isScrolling: false,
    page: 0,
    searchString: '',
    consumer: null
  });

  const fetchConsumptions = async (): Promise<
    ModelExpenditureConsumption[] | null
  > => {
    const func = async (): Promise<ModelExpenditureConsumption[] | null> => {
      const res = await useExpentiture.fetchGetExpenditures({
        page: state.page
      });

      if (!res) return null;

      return res.rows;
    };

    if (options?.decorators?.fetch) {
      return await options.decorators.fetch(func)();
    }

    return await func();
  };

  const paginationFetch = async (): Promise<void> => {
    state.page = state.page + 1;

    await fetchConsumptions();
  };

  const callPagination = (event: Event) => {
    handleScroll({
      event,
      fetchFunction: paginationFetch,
      itemsCount: getExpendituresCount.value,
      itemsLength: getExpenditures.value.length,
      state: state,
      scrollElement: '.scroll-wrapper__slot'
    });
  };

  const clearPagination = (): void => {
    const func = () => {
      state.page = 0;
    };

    // если передан декоратор, то оборачиваем функию запрос в нее
    // в основном для сброса других данных
    if (options?.decorators?.clearPagination) {
      return options?.decorators?.clearPagination(func)();
    }

    return func();
  };

  const resetFilters = (): void => {
    clearPagination();
    state.searchString = '';
  };

  const getOneConsumptionOrder = (
    order: ModelExpenditureConsumption
  ): IConsumptionOrder => {
    const type = order.sh_comlit_id
      ? EnumConsumptionOrder.shippment
      : EnumConsumptionOrder.waybill;

    let document: ModelDocuments | null = null;

    switch (type) {
      case EnumConsumptionOrder.shippment:
        document = order.sh_complit?.documents[0] || null;
        break;

      case EnumConsumptionOrder.waybill:
        document = order.waybill?.documents[0] || null;
        break;
    }

    return {
      type,
      base: document?.name || '',
      baseId: document?.id || null,
      date: dateToFormat(order.createdAt),
      id: order.id,
      items: []
    };
  };

  return {
    state,
    handleRange,
    range,
    fetchConsumptions,
    callPagination,
    resetFilters,
    clearPagination,
    getOneConsumptionOrder
  };
};

export default useConsumptionScladTable;
