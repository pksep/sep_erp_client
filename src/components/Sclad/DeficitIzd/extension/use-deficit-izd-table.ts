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

export const useDeficitIzdTable = () => {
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

  const paginationFetch = async (): Promise<void> => {
    state.page = state.page + 1;

    await fetchProductDeficit();
  };

  const callPagination = event => {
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
    state.page = 0;
    productStore.clearProduct();
  };

  return {
    state,
    fetchProductDeficit,
    callPagination,
    clearPagination
  };
};
