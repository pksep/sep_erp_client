import useMarks from '@/api/marks';
import type { IMarkResultsPage } from '@/api/interface/marks.interface';
import useUsers from '@/api/users';
import useFilters from '@/extensions/filters/use-filter';
import useCalendar from '@/extensions/use-calendar';
import { useTablePageWindow } from '@/extensions/use-table-page-window';
import type { TCroppedUser } from '@/stores/interfaces/users';
import { useOperationStore } from '@/stores/operation';
import { getTimeForRequest } from '@/utils/date/default-date';
import type { IRangeForDatePicker } from '@/utils/interface';
import type { ModelMarks } from '@pksep/zod-shared';
import { onUnmounted, reactive, toRefs, watch } from 'vue';
import type {
  IResultWorkDetailsState,
  IResultWorkTable,
  IResultWorkTableOptions,
  ResultWorkFilters
} from '../interfaces/interfaces';

/** Загружает результаты работ и поддерживает ограниченное окно при двусторонней прокрутке. */
const useResultWorkTable = (
  options?: IResultWorkTableOptions
): IResultWorkTable => {
  const { fetchResultWorkMarks } = useMarks();
  const operationStore = useOperationStore();
  const { fetchGetUserById } = useUsers();
  const { setQueries } = useFilters();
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

  const details = reactive<IResultWorkDetailsState>({
    searchString: options?.filters?.q ?? '',
    responsibleUserIds: options?.filters?.responsibleUserIds ?? [],
    selectTypeOperation: options?.filters?.selectTypeOperation ?? null,
    resultTime: 0,
    userInitials: [],
    choosenUsers: [],
    allTypeOperations: []
  });

  const pageWindow = useTablePageWindow<
    ModelMarks,
    ResultWorkFilters,
    IMarkResultsPage
  >({
    pageSize: 50,
    rowKey: row => row.id,
    fetchPage: (page, filters) => fetchResultWorkMarks({ ...filters, page }),
    onPageLoaded: (response, page) => {
      if (page === 0) details.resultTime = response.resultTime;
    }
  });
  const state = reactive({ ...toRefs(details), ...toRefs(pageWindow.state) });
  let disposed = false;

  /** Снимает фильтры для запроса страницы или подготовки отчёта. */
  const getExcelExportFilters = (): ResultWorkFilters => ({
    dateRange: getTimeForRequest(range.value),
    responsibleUserIds: [...state.responsibleUserIds],
    searchString: state.searchString,
    selectTypeOperation: state.selectTypeOperation
      ? Number(state.selectTypeOperation)
      : null
  });

  /** Перезагружает окно с текущими фильтрами и сбрасывает итог предыдущей выборки. */
  const reloadMarks = async (): Promise<void> => {
    details.resultTime = 0;
    await pageWindow.reload(getExcelExportFilters());
  };

  /** Сохраняет текущие фильтры в URL. */
  const setPath = (): void => {
    setQueries({
      q: state.searchString || undefined,
      startDate: range.value?.start?.toString() ?? null,
      endDate: range.value?.end?.toString() ?? null,
      typeOperation: state.selectTypeOperation
        ? state.selectTypeOperation.toString()
        : undefined,
      responsibleUserIds: state.responsibleUserIds.map(String)
    });
  };

  /** Применяет поиск и сохраняет его в URL. */
  const handleSearch = (newValue: string): void => {
    state.searchString = newValue;
    setPath();
  };

  /** Применяет выбранный диапазон дат. */
  const handleRange = (value?: IRangeForDatePicker | null): void => {
    handleChange(value);
    setPath();
  };

  /** Применяет список сотрудников, выбранный пользователем. */
  const unmountUser = (users: TCroppedUser[]): void => {
    state.userInitials = users.map(user => ({
      key: String(user.id),
      value: user.login,
      hint: user.initial
    }));
    state.responsibleUserIds = users.map(user => user.id);
    state.choosenUsers = users.map(user => String(user.id));
    setPath();
  };

  /** Загружает подписи сотрудников из URL, сохраняя исходный порядок фильтра. */
  const initUsersFilter = async (): Promise<void> => {
    const ids = state.responsibleUserIds;
    if (!ids.length) return;

    const users = await Promise.all(
      ids.map(id =>
        fetchGetUserById({
          id,
          attributes: ['login', 'initial', 'id'],
          includes: []
        })
      )
    );
    if (disposed || state.responsibleUserIds !== ids) return;

    unmountUser(users.filter(user => user != null));
  };

  /** Очищает фильтр по сотрудникам. */
  const clearUserFilter = (): void => {
    unmountUser([]);
  };

  /** Применяет тип операции и сохраняет фильтры в URL. */
  const unmountOperation = (value: string): void => {
    const operation = state.allTypeOperations.find(item => item.key === value);
    state.selectTypeOperation = operation ? Number(operation.key) : null;
    setPath();
  };

  /** Загружает варианты фильтра по типу операции. */
  const initOperation = async (): Promise<void> => {
    const operations = await operationStore.getAllTypeOperations(true);
    state.allTypeOperations = operations.map(operation => ({
      key: String(operation.id),
      value: operation.name
    }));
  };

  /** Возвращает экран к фильтрам за текущий день. */
  const reset = (): void => {
    state.searchString = '';
    state.responsibleUserIds = [];
    state.choosenUsers = [];
    state.userInitials = [];
    state.selectTypeOperation = null;
    range.value = { start: new Date(), end: new Date() };
    setPath();
  };

  // Все изменения фильтров используют один путь сброса, включая смену типа операции.
  watch(
    [
      () => state.searchString,
      range,
      () => state.responsibleUserIds.join(','),
      () => Number(state.selectTypeOperation) || null
    ],
    reloadMarks,
    { deep: true }
  );

  onUnmounted(() => {
    disposed = true;
  });

  return {
    state,
    range,
    handleRange,
    reloadMarks,
    retryMarks: pageWindow.retry,
    callPagination: pageWindow.handleScroll,
    handleSearch,
    reset,
    unmountUser,
    initUsersFilter,
    clearUserFilter,
    initOperation,
    unmountOperation,
    getExcelExportFilters,
    getPrintItems: pageWindow.getVisitedRows
  };
};

export default useResultWorkTable;
