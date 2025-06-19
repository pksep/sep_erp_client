import {
  IComingToScladWaybill,
  TComingToScladWaybillProvider
} from '@/components/Sclad/ComingToSclad/interfaces/interfaces';
import useCalendar from '@/extensions/use-calendar';
import useTransate from '@/extensions/use-translate';
import { useWaybillsStore } from '@/stores/waybills';
import getUTCDate from '@/utils/date/get-utc-date';
import { IExtenstionOptions } from '@/utils/extensions/interface';
import { handleScroll } from '@/utils/pagination';
import {
  DateRangeType,
  dateToFormat,
  IProductList,
  ModelWaybill,
  WaybilTypeComingEnums
} from '@sep-erp-server/zod-shared';
import { storeToRefs } from 'pinia';
import { reactive, watch } from 'vue';

const useComingToSclad = (options?: IExtenstionOptions) => {
  const waybillsStore = useWaybillsStore();
  const { $tt } = useTransate();
  const { range, handleChange: handleRange } = useCalendar({
    defaultRange: {
      start: new Date(2020, 0, 1),
      end: new Date()
    }
  });

  const { getAllWaybills, getAllWaybillsCount } = storeToRefs(waybillsStore);

  const state = reactive<{
    isScrolling: boolean;
    searchString: string;
    page: number;
    typeComing: WaybilTypeComingEnums[];
    optionsTypeComing: {
      value: WaybilTypeComingEnums;
      label: string;
      type: 'blue' | 'violet' | 'green';
    }[];
  }>({
    isScrolling: false,
    page: 0,
    searchString: '',
    typeComing: [],
    optionsTypeComing: [
      {
        value: WaybilTypeComingEnums.metal,
        label: $tt('comingToSclad.table.providers.metalloworking'),
        type: 'blue'
      },
      {
        value: WaybilTypeComingEnums.cbed,
        label: $tt('comingToSclad.table.providers.assembly'),
        type: 'violet'
      },
      {
        value: WaybilTypeComingEnums.provider,
        label: $tt('comingToSclad.table.providers.company'),
        type: 'green'
      }
    ]
  });

  watch([() => state.searchString, () => state.typeComing], async () => {
    clearPagination();
    await fetchWaybill();
  });

  watch(
    range,
    async () => {
      clearPagination();
      await fetchWaybill();
    },
    {
      deep: true
    }
  );

  const fetchWaybill = async (): Promise<any | null> => {
    const func = async (): Promise<any | null> => {
      const date: DateRangeType = {
        start: range.value.start
          ? getUTCDate(range.value.start)
          : getUTCDate(new Date(2000, 0, 1)),
        end: range.value.end
          ? getUTCDate(range.value.end)
          : getUTCDate(new Date(2100, 0, 1))
      };
      const res = await waybillsStore.fetchWaybill({
        searchString: state.searchString,
        page: state.page,
        dateRange: date,
        typeComing: state.typeComing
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
    state.page++;
    await fetchWaybill();
  };

  const callPagination = (event: Event): void => {
    handleScroll({
      event,
      fetchFunction: paginationFetch,
      filesCount: getAllWaybillsCount.value,
      allFilesLength: getAllWaybills.value.length,
      state: state,
      scrollElement: '.scroll-wrapper__slot',
      doc: document
    });
  };

  const resetFilter = (): void => {
    state.searchString = '';
    range.value = {
      start: new Date(),
      end: new Date(2020, 0, 1)
    };
    clearPagination();
  };

  const clearPagination = (): void => {
    const func = () => {
      state.page = 0;
      waybillsStore.clearWaybill();
    };

    // если передан декоратор, то оборачиваем функию запрос в нее
    // в основном для сброса других данных
    if (options?.decorators?.clearPagination) {
      return options?.decorators?.clearPagination(func)();
    }

    return func();
  };

  const handleChangeTypeComing = (
    type: WaybilTypeComingEnums[] | null
  ): void => {
    state.typeComing = type;
  };

  // Получаем все накладные в форматированном виде
  const getWaybills = (waybills: ModelWaybill[]): IComingToScladWaybill[] => {
    const result: IComingToScladWaybill[] = waybills.map(waybill => {
      const arrivalDate = waybill.createdAt
        ? dateToFormat(waybill.createdAt)
        : '-';

      const titleFile = waybill.documents.length ? waybill.documents[0] : null;

      const [providerName, providerType] = getProvider(waybill);

      const product = getProductItems(waybill);

      const sum = getSum(waybill);

      return {
        ...waybill,
        product,
        arrivalDate,
        titleFile,
        providerName,
        providerType,
        sum
      };
    });

    return result;
  };

  // получаем тип провадера
  const getProvider = (
    waybill: ModelWaybill
  ): [string, TComingToScladWaybillProvider] => {
    let provider = $tt('comingToSclad.table.providers.warehouse');
    let providerType: TComingToScladWaybillProvider = 'default';

    switch (waybill.type_сoming) {
      case WaybilTypeComingEnums.metal:
        provider = $tt('comingToSclad.table.providers.metalloworking');
        providerType = 'blue';
        break;

      case WaybilTypeComingEnums.cbed:
        provider = $tt('comingToSclad.table.providers.assembly');
        providerType = 'violet';
        break;

      case WaybilTypeComingEnums.provider:
        provider = $tt('comingToSclad.table.providers.company');
        providerType = 'green';
        break;

      default:
        provider = '';
        providerType = 'default';
        break;
    }

    return [provider, providerType];
  };

  /**
   * Получаем продукт в приходе
   */
  const getProductItems = (wabyill: ModelWaybill): IProductList[] => {
    // const result: IProductList = {
    //   id: wabyill,
    //   name: wabyill?.detal?.name || '',
    // };

    return wabyill.product;
  };

  const getSum = (waybill: ModelWaybill): string => {
    const product = waybill.product;

    if (!product) return '';

    let count = 0;
    const pars = product;
    for (const prod of pars) {
      count = count + Number(prod.kol) * Number(prod.sum);
    }
    return count.toString();
  };

  return {
    state,
    range,
    handleRange,
    callPagination,
    clearPagination,
    fetchWaybill,
    resetFilter,
    handleChangeTypeComing,
    getWaybills
  };
};

export default useComingToSclad;
