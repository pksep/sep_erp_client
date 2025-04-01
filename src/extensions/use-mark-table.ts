import { TMarkResultFetch } from '@/extensions/interface/interface';
import { useMarkStore } from '@/stores/marks';
import { handleScroll } from '@/utils/pagination';
import { storeToRefs } from 'pinia';
import { reactive, ref } from 'vue';

const useMarkTable = () => {
  const markStore = useMarkStore();
  const { getMarksCount, getMarks } = storeToRefs(markStore);
  const state = reactive<{ isScrolling: boolean }>({
    isScrolling: true
  });
  const page = ref<number>(0);
  const searchString = ref<string | undefined>();

  const updateData = async (data: TMarkResultFetch): Promise<void> => {
    await markStore.fetchResultWorkMarks({
      page: page.value,
      searchString: searchString.value,
      ...data
    });
  };

  const paginationFetch = async (data: TMarkResultFetch) => {
    page.value += 1;
    await updateData(data);
  };

  const callPagination = (event: Event, data: TMarkResultFetch) => {
    handleScroll({
      event,
      fetchFunction: paginationFetch.bind(null, data),
      filesCount: getMarksCount.value,
      allFilesLength: getMarks.value.length,
      state: state,
      scrollElement: '.result-work__table-scroll',
      el: document
    });
  };

  const clearMarkResults = (): void => markStore.clearMarksData();

  return {
    getMarks,
    getMarksCount,
    state,
    page,
    searchString,
    updateData,
    paginationFetch,
    callPagination,
    clearMarkResults
  };
};

export default useMarkTable;
