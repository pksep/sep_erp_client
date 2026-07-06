import { TMarkResultFetch } from '@/extensions/interface/interface';
import { useMarkStore } from '@/stores/marks';
import getDateFromNormal from '@/utils/date/get-date-from-normal';
import { handleScroll } from '@/utils/pagination';
import { storeToRefs } from 'pinia';
import { computed, reactive, ref } from 'vue';

const useMarkTable = () => {
  const markStore = useMarkStore();
  const { getMarksCount, getMarks } = storeToRefs(markStore);
  const state = reactive<{
    isScrolling: boolean;
    isLoading: boolean;
    isPaginating: boolean;
  }>({
    isScrolling: false,
    isLoading: false,
    isPaginating: false
  });
  const page = ref<number>(0);
  const searchString = ref<string | undefined>();

  const sortedMarkByDate = computed(() =>
    getMarks.value.slice().sort((a, b) => {
      return (
        getDateFromNormal(b.date_build).getTime() -
        getDateFromNormal(a.date_build).getTime()
      );
    })
  );

  const updateData = async (data: TMarkResultFetch): Promise<void> => {
    await markStore.fetchResultWorkMarks({
      page: page.value,
      searchString: searchString.value,
      ...data
    });
  };

  /**
   * Загружает первую страницу работ с полным skeleton.
   * @param data Параметры фильтрации результатов работ.
   */
  const updateDataWithSkeleton = async (
    data: TMarkResultFetch
  ): Promise<void> => {
    // Полный skeleton показываем только при загрузке первой страницы.
    state.isLoading = true;

    try {
      // Выполняем текущую загрузку результатов работ.
      await updateData(data);
    } finally {
      // Снимаем skeleton независимо от результата запроса.
      state.isLoading = false;
    }
  };

  /**
   * Загружает следующую страницу работ без управления skeleton.
   * @param data Параметры фильтрации результатов работ.
   */
  const paginationFetch = async (data: TMarkResultFetch): Promise<void> => {
    page.value += 1;
    await updateData(data);
  };

  /**
   * Загружает следующую страницу работ и показывает skeleton пагинации.
   * @param data Параметры фильтрации результатов работ.
   */
  const paginationWithSkeleton = async (
    data: TMarkResultFetch
  ): Promise<void> => {
    // При полной загрузке нижний skeleton не нужен.
    state.isPaginating = !state.isLoading;

    try {
      // Добавляем следующую страницу к текущему списку работ.
      await paginationFetch(data);
    } finally {
      // Снимаем skeleton пагинации после завершения запроса.
      state.isPaginating = false;
    }
  };

  /**
   * Обрабатывает scroll таблицы работ и запускает догрузку.
   * @param event Событие прокрутки таблицы.
   * @param data Параметры фильтрации результатов работ.
   */
  const callPagination = async (
    event: Event,
    data: TMarkResultFetch
  ): Promise<void> => {
    // handleScroll сам проверяет, достигнут ли низ таблицы.
    await handleScroll({
      event,
      fetchFunction: paginationWithSkeleton.bind(null, data),
      itemsCount: getMarksCount.value,
      itemsLength: getMarks.value.length,
      state: state,
      scrollElement: '.users-work-table'
    });
  };

  const clearMarkResults = (): void => {
    markStore.clearMarksData();
    page.value = 0;
  };

  return {
    getMarks,
    getMarksCount,
    sortedMarkByDate,
    state,
    page,
    searchString,
    updateData,
    updateDataWithSkeleton,
    paginationFetch,
    paginationWithSkeleton,
    callPagination,
    clearMarkResults
  };
};

export default useMarkTable;
