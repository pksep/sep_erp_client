import { useProductStore } from '@/stores/product';
import { handleScroll } from '@/utils/pagination';
import {
  enumDeficit,
  IResponseRowsPagination,
  ModelProductDeficit,
  statusWorkingsDeficit
} from '@sep-erp-server/zod-shared';
import { storeToRefs } from 'pinia';
import { reactive, watch } from 'vue';

export const useDeficitIzdTable = (options?: {
  decorators?: {
    fetch?: <T extends (...args: any[]) => Promise<any>>(
      calle: T
    ) => (...args: Parameters<T>) => Promise<ReturnType<T>>;
    clearPagination?: <T extends () => any>(calle: T) => () => void;
  };
}) => {
  const productStore = useProductStore();

  const state = reactive<{
    isScrolling: boolean;
    selectEnumDeficit: enumDeficit;
    selectEnumStatus: statusWorkingsDeficit;
    shipmentId: null | number;
    productIds: [];
    searchString: string;
    page: number;
  }>({
    isScrolling: false,
    page: 0,
    productIds: [],
    searchString: '',
    selectEnumDeficit: enumDeficit.all,
    selectEnumStatus: statusWorkingsDeficit.all,
    shipmentId: null
  });

  const { allProductsCount, allProduct } = storeToRefs(productStore);

  watch(
    () => state.searchString,
    async () => {
      clearPagination();
      await fetchProductDeficit();
    }
  );

  const fetchProductDeficit =
    async (): Promise<IResponseRowsPagination<ModelProductDeficit> | null> => {
      // функция запроса данных
      const func =
        async (): Promise<IResponseRowsPagination<ModelProductDeficit> | null> => {
          const res = await productStore.fetchDeficit({
            stautsWorking: state.selectEnumStatus,
            statusDeficit: state.selectEnumDeficit,
            shipmentId: state.shipmentId,
            productIds: state.productIds,
            searchString: state.searchString,
            page: state.page
          });

          return res;
        };

      // если передан декоратор, то оборачиваем функию запрос в нее
      // в основном для loder
      if (options?.decorators?.fetch) {
        const res = await options.decorators.fetch(func)();

        return res;
      }

      const res = await func();

      return res;
    };

  const paginationFetch = async (): Promise<void> => {
    state.page = state.page + 1;

    await fetchProductDeficit();
  };

  const callPagination = (event: Event) => {
    handleScroll({
      event,
      fetchFunction: paginationFetch,
      filesCount: allProductsCount.value,
      allFilesLength: allProduct.value.length,
      state: state,
      scrollElement: '.scroll-wrapper__slot'
    });
  };

  const clearPagination = (): void => {
    const func = () => {
      state.page = 0;
      productStore.clearProduct();
    };

    // если передан декоратор, то оборачиваем функию запрос в нее
    // в основном для сброса других данных
    if (options?.decorators?.clearPagination) {
      return options?.decorators?.clearPagination(func)();
    }

    return func();
  };

  return {
    state,
    fetchProductDeficit,
    callPagination,
    clearPagination
  };
};
