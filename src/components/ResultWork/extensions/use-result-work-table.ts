import { IOptionWithHint } from '@/components/interface';
import useFilters from '@/extensions/filters/use-filter';
import useCalendar from '@/extensions/use-calendar';
import { TCroppedUser } from '@/stores/interfaces/users';
import { useMarkStore } from '@/stores/marks';
import { useUsersStore } from '@/stores/users';
import { getTimeForRequest } from '@/utils/date/default-date';
import { IExtenstionOptions } from '@/utils/extensions/interface';
import { IRangeForDatePicker } from '@/utils/interface';
import { handleScroll } from '@/utils/pagination';
import { ModelMarks } from '@pksep/zod-shared';
import { storeToRefs } from 'pinia';
import { nextTick, onMounted, onUnmounted, reactive, watch } from 'vue';

const useResultWorkTable = (
  options?: IExtenstionOptions & {
    filters?: {
      responsibleUserIds?: number[];
      selectTypeOperation?: number | null;
      rangeStart?: Date | null;
      rangeEnd?: Date | null;
      q?: string;
    };
  }
) => {
  const markStore = useMarkStore();
  const userStore = useUsersStore();

  const { getMarks, getMarksCount } = storeToRefs(markStore);

  const { range, handleChange } = useCalendar({
    defaultRange: {
      start:
        options?.filters?.rangeStart !== undefined
          ? options.filters.rangeStart
          : new Date(),
      end:
        options?.filters?.rangeEnd !== undefined
          ? options.filters.rangeEnd
          : new Date()
    }
  });

  const { setQueries } = useFilters();

  const state = reactive<{
    isScrolling: boolean;
    page: number;
    searchString: string | undefined;
    responsibleUserIds: number[] | undefined;
    selectTypeOperation: number | null | undefined;
    isCanFetch: boolean;
    resultTime: number;
    userInitials: IOptionWithHint[];
    choosenUsers: string[];
  }>({
    isScrolling: false,
    isCanFetch: true,
    page: 0,
    searchString: options?.filters?.q || '',
    responsibleUserIds: options?.filters?.responsibleUserIds || [],
    selectTypeOperation: options?.filters?.selectTypeOperation || null,
    resultTime: 0,
    userInitials: [],
    choosenUsers: []
  });

  watch(
    [() => state.searchString, range, () => state.responsibleUserIds],
    () => {
      if (!state.isCanFetch) return;
      clearPaginationData();
      fetchMarks();
    },
    {
      deep: true
    }
  );

  /**
   * Подгружает данные по результам работ
   * @returns
   */
  const fetchMarks = async (): Promise<ModelMarks[]> => {
    const fetch = async (): Promise<ModelMarks[]> => {
      const date = getTimeForRequest(range.value);

      const res = await markStore.fetchResultWorkMarks({
        dateRange: date,
        page: state.page,
        responsibleUserIds: state.responsibleUserIds,
        searchString: state.searchString,
        selectTypeOperation: state.selectTypeOperation
      });

      state.resultTime = res.resultTime;

      return res.rows;
    };

    if (options?.decorators?.fetch) {
      const res = await options.decorators.fetch(fetch)();

      return res;
    }

    return await fetch();
  };

  /** Вызывает подгрузку данных на страницу больше */
  const paginationFetch = async () => {
    state.page += 1;
    await fetchMarks();
  };

  /** Отслеживает момент скрола и вызывает пагинацию при прокрутки до конца */
  const callPagination = (event: Event) => {
    handleScroll({
      event,
      fetchFunction: paginationFetch,
      itemsCount: getMarksCount.value,
      itemsLength: getMarks.value.length,
      state: state,
      scrollElement: '.scroll-wrapper__slot'
    });
  };

  /**
   * Меняет значение поиска для фильтра
   */
  const handleSearch = async (newValue: string): Promise<void> => {
    state.searchString = newValue;
    setPath();
  };

  /**
   * Сбрасывает пагинацию
   */
  const clearPaginationData = () => {
    state.page = 0;
    markStore.clearMarksData();
  };

  const handleRange = (range?: IRangeForDatePicker | null): void => {
    handleChange(range);
    setPath();
  };

  const unmountUser = (user: TCroppedUser[]): void => {
    state.userInitials = user.map(value => ({
      key: String(value.id),
      value: value.login,
      hint: value.initial
    }));

    state.responsibleUserIds = user.map(item => item.id);

    state.choosenUsers = user.map(item => String(item.id));

    setPath();
  };

  const initUsersFilter = async (): Promise<void> => {
    if (state.responsibleUserIds.length === 0) return;
    const promises = [];

    const users: TCroppedUser[] = [];

    state.responsibleUserIds.forEach(id => {
      promises.push(
        (async () => {
          const user = await userStore.getUserById(id);

          if (user) users.push(user);
        })()
      );
    });

    await Promise.all(promises);

    unmountUser(users);
  };

  const clearUserFilter = (): void => {
    state.responsibleUserIds = [];
    state.choosenUsers = [];
    state.userInitials = [];
    setPath();
  };

  /**
   * Устанавливает query в путь
   */
  const setPath = (): void => {
    const usersStringIds = state.responsibleUserIds
      ? state.responsibleUserIds.map(String)
      : undefined;

    setQueries({
      q: state.searchString || undefined,

      startDate: range.value?.start ? range.value?.start.toString() : null,

      endDate: range.value?.end ? range.value?.end.toString() : null,

      selectTypeOperation: state.selectTypeOperation
        ? state.selectTypeOperation.toString()
        : undefined,

      responsibleUserIds: usersStringIds
    });
  };

  /**
   * Сбрасывает фильтры
   */
  const reset = (): void => {
    state.isCanFetch = false;
    state.page = 0;
    state.searchString = '';
    state.responsibleUserIds = [];
    state.choosenUsers = [];
    state.userInitials = [];
    state.selectTypeOperation = null;
    range.value = {
      start: new Date(),
      end: new Date()
    };

    nextTick(() => {
      state.isCanFetch = true;
      setPath();
    });
  };

  onMounted(() => {
    clearPaginationData();
  });

  onUnmounted(() => {
    reset();
    clearPaginationData();
  });

  return {
    state,
    range,
    handleRange,
    fetchMarks,
    callPagination,
    clearPaginationData,
    handleSearch,
    reset,
    getMarks,
    getMarksCount,
    unmountUser,
    initUsersFilter,
    clearUserFilter
  };
};

export default useResultWorkTable;
