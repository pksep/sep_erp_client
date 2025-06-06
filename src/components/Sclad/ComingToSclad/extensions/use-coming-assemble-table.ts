import { IComing } from '@/components/Sclad/ComingToSclad/interfaces/interfaces';
import { useAssembleStore } from '@/stores/assemble';
import { IExtenstionOptions } from '@/utils/extensions/interface';
import { handleScroll } from '@/utils/pagination';
import { ModelAssemble } from '@sep-erp-server/zod-shared';
import { storeToRefs } from 'pinia';
import { reactive, watch } from 'vue';

const useComingAssembleTable = (options?: IExtenstionOptions) => {
  const assembleStore = useAssembleStore();
  const { getAssembles, getAssemblesCount } = storeToRefs(assembleStore);

  const state = reactive<{
    isScrolling: boolean;
    page: number;
    searchString: string;
  }>({
    isScrolling: false,
    page: 0,
    searchString: ''
  });

  watch(
    () => state.searchString,
    async () => {
      clearPagination();
      await fetchAssembleComing();
    }
  );

  const fetchAssembleComing = async (): Promise<void> => {
    const func = async (): Promise<void> => {
      await assembleStore.fetchAssembleComing({
        page: state.page,
        searchString: state.searchString
      });
    };

    if (options?.decorators?.fetch) {
      const res = await options.decorators.fetch(func)();

      return res;
    }

    return await func();
  };

  const paginationFetch = async (): Promise<void> => {
    state.page++;
    await fetchAssembleComing();
  };

  const callPagination = (event: Event): void => {
    handleScroll({
      event,
      fetchFunction: paginationFetch,
      filesCount: getAssemblesCount.value,
      allFilesLength: getAssembles.value.length,
      state: state,
      scrollElement: '.coming-table .scroll-wrapper__slot',
      doc: document
    });
  };

  const clearPagination = (): void => {
    const func = () => {
      state.page = 0;
      assembleStore.clearAssemble();
    };

    // если передан декоратор, то оборачиваем функию запрос в нее
    // в основном для сброса других данных
    if (options?.decorators?.clearPagination) {
      return options?.decorators?.clearPagination(func)();
    }

    return func();
  };

  const getAssembleComing = (comming: ModelAssemble[]): IComing[] => {
    const result: IComing[] = comming.map(assemble => {
      const isSelected: boolean = false;
      const countParish = assemble.maxCreateKol;

      return {
        ...assemble,
        isSelected,
        countParish
      };
    });

    return result;
  };

  const resetFilter = (): void => {
    state.searchString = '';
  };

  return {
    state,
    fetchAssembleComing,
    callPagination,
    paginationFetch,
    clearPagination,
    getAssembleComing,
    getAssembles,
    getAssemblesCount,
    resetFilter
  };
};

export default useComingAssembleTable;
