import { useProductStore } from '@/stores/product';
import { handleScroll } from '@/utils/pagination';
import { storeToRefs } from 'pinia';
import { reactive, ref } from 'vue';

export const useDeficitIzdTable = () => {
  const productStore = useProductStore();
  const page = ref<number>(0);

  const state = reactive<{ isScrolling: boolean }>({
    isScrolling: true
  });

  const { allProductsCount, allProduct } = storeToRefs(productStore);

  const paginationFetch = async (): Promise<void> => {
    console.log(page);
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

  return {
    callPagination
  };
};
