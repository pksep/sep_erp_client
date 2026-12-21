import { handleScroll } from '@/utils/pagination';
import { computed, reactive, ref, toRefs } from 'vue';
import { getTimeForRequest } from '@/utils/date/default-date';
import useActions from '@/api/actions';
import { IRangeForDatePicker } from '@pksep/yui';
import { isClientError } from '@pksep/reqi';
import { isAbortError, showMessage } from '@/utils';
import type {
  ActionHistoryRow,
  ActionsHistoryQuery,
  TActionTableRetryFetch
} from '@/extensions/actions/interface';

import { useTablePageWindow } from '@/extensions/use-table-page-window';
import {
  createActionHistoryReader,
  needsBoardHistory
} from './action-history-reader';

/**
 * Управляет загрузкой, ошибками и пагинацией таблицы истории действий.
 */
const useActionTable = (includeBoardHistory = false) => {
  const { fetchActionsByObject } = useActions();
  let readActions = includeBoardHistory
    ? createActionHistoryReader()
    : fetchActionsByObject;
  const searchString = ref<string>('');
  const isWindowed = ref(false);
  const pageWindow = useTablePageWindow({
    pageSize: 100,
    maxPages: 2,
    rowKey: (action: ActionHistoryRow): number => action.id,
    fetchPage: async (offset, filters: ActionsHistoryQuery) => {
      try {
        return await fetchActionsByObject({ ...filters, offset });
      } catch (error) {
        if (isClientError(error)) {
          const message = error.message;
          if (!isAbortError(error)) showMessage('', message, 'e');
        }
        throw error;
      }
    }
  });
  let retryFetch: TActionTableRetryFetch | null = null;
  let filterVersion = 0;
  const state = reactive<{
    isScrolling: boolean;
    isLoading: boolean;
    isPaginating: boolean;
    page: number;
    actions: ActionHistoryRow[];
    count: number;
    isErrorFetch: boolean;
  }>({
    isScrolling: false,
    isLoading: false,
    isPaginating: false,
    page: 0,
    actions: [],
    count: 0,
    isErrorFetch: false
  });

  const visibleState = reactive({
    ...toRefs(state),
    actions: computed(() =>
      isWindowed.value ? pageWindow.state.items : state.actions
    ),
    count: computed(() =>
      isWindowed.value ? pageWindow.state.totalCount : state.count
    ),
    isLoading: computed(() =>
      isWindowed.value ? pageWindow.state.loader : state.isLoading
    ),
    isPaginating: computed(() =>
      isWindowed.value
        ? pageWindow.state.loadingDirection === 'down'
        : state.isPaginating
    ),
    isErrorFetch: computed(() =>
      isWindowed.value ? pageWindow.state.isErrorFetch : state.isErrorFetch
    )
  });

  /** Снимает параметры фильтра для обоих источников журнала. */
  const getRequest = (
    data: ActionsHistoryQuery,
    offset: number
  ): ActionsHistoryQuery => ({
    typeObject: data.typeObject,
    offset,
    entitySearch: data.entitySearch,
    idObject: data.idObject,
    operationId: data.operationId,
    relativeActionType: data.relativeActionType,
    responsibleId: data.responsibleId && [...data.responsibleId],
    searchString: data.searchString || searchString.value,
    rangeDate: getTimeForRequest(data.rangeDate as IRangeForDatePicker)
  });

  /**
   * Загружает текущую страницу истории действий.
   * @param data Параметры фильтрации истории.
   * @param replaceActions Нужно ли заменить текущие строки результатом запроса.
   */
  const fetchActions = async (
    data: ActionsHistoryQuery,
    replaceActions = false
  ): Promise<boolean> => {
    const version = filterVersion;
    const offset = state.page;

    // Скрываем предыдущую ошибку перед каждой новой попыткой загрузки.
    state.isErrorFetch = false;

    try {
      // Запрашиваем страницу истории с текущими параметрами фильтрации.
      const res = await readActions(getRequest(data, offset));

      // Ответ предыдущего набора фильтров мог прийти после нового.
      if (version !== filterVersion) return false;

      // Первую страницу заменяем только после успешного ответа.
      state.actions = replaceActions
        ? [...res.rows]
        : [...state.actions, ...res.rows];
      state.count = res.count;

      // Очищаем сохраненный retry после успешной загрузки страницы.
      retryFetch = null;
      return true;
    } catch (error) {
      // Отмененный запрос не должен отображаться как ошибка таблицы.
      if (version !== filterVersion || isAbortError(error)) return false;

      // Сохраняем точный запрос и режим обновления для кнопки refresh.
      retryFetch = fetchActions.bind(null, data, replaceActions);

      // Показываем ошибку таблицы, сохраняя ранее загруженную историю.
      state.isErrorFetch = true;

      // Используем сообщение API, если оно доступно в клиентской ошибке.
      if (isClientError(error)) {
        showMessage('', error.message, 'e');
        return false;
      }

      throw error;
    }
  };

  /**
   * Повторяет последний запрос, завершившийся ошибкой.
   */
  const retryLastFetch = async (): Promise<boolean> => {
    if (isWindowed.value) {
      if (!pageWindow.state.isErrorFetch) return false;
      await pageWindow.retry();
      return !pageWindow.state.isErrorFetch;
    }
    // Если ошибок загрузки не было, повторять запрос не требуется.
    if (!retryFetch) return false;

    // Запоминаем обработчик до запроса, так как успешная загрузка очистит его.
    const retry = retryFetch;

    // Повторяем запрос с той же страницей, фильтрами и режимом замены строк.
    return retry();
  };

  /**
   * Загружает первую страницу действий с полным skeleton.
   * @param data Параметры фильтрации истории действий.
   */
  const fetchActionsWithSkeleton = async (
    data: ActionsHistoryQuery
  ): Promise<void> => {
    const version = ++filterVersion;
    state.page = 0;
    if (includeBoardHistory) readActions = createActionHistoryReader();
    state.isPaginating = false;
    retryFetch = null;

    isWindowed.value = includeBoardHistory && !needsBoardHistory(data);
    if (isWindowed.value) {
      state.actions = [];
      await pageWindow.reload(getRequest(data, 0));
      return;
    }
    pageWindow.clear();

    // Полный skeleton нужен только для загрузки первой страницы.
    state.isLoading = true;

    try {
      // Выполняем текущий запрос истории изменений.
      await fetchActions(data, true);
    } finally {
      // Снимаем skeleton независимо от результата запроса.
      if (version === filterVersion) state.isLoading = false;
    }
  };

  /**
   * Загружает следующую страницу истории без управления skeleton.
   * @param data Параметры фильтрации истории действий.
   */
  const paginationFetch = async (
    data: ActionsHistoryQuery
  ): Promise<boolean> => {
    // Переходим к следующей странице перед запросом пагинации.
    state.page += 1;
    const isLoaded = await fetchActions(data);

    // При ошибке сохраняем номер страницы, чтобы refresh повторил этот запрос.

    return isLoaded;
  };

  /**
   * Загружает следующую страницу истории и показывает skeleton пагинации.
   * @param data Параметры фильтрации истории действий.
   */
  const paginationWithSkeleton = async (
    data: ActionsHistoryQuery
  ): Promise<void> => {
    if (state.isLoading) return;

    const version = filterVersion;
    state.isPaginating = true;

    try {
      // Добавляем следующую страницу к текущей истории.
      await paginationFetch(data);
    } finally {
      // Снимаем skeleton пагинации после завершения запроса.
      if (version === filterVersion) state.isPaginating = false;
    }
  };

  /**
   * Обрабатывает scroll таблицы истории и запускает догрузку.
   * @param event Событие прокрутки таблицы.
   * @param data Параметры фильтрации истории действий.
   */
  const callPagination = async (
    event: Event,
    data: ActionsHistoryQuery
  ): Promise<void> => {
    if (isWindowed.value) {
      await pageWindow.handleScroll(event);
      return;
    }
    // handleScroll сам проверяет, достигнут ли низ таблицы.
    await handleScroll({
      event,
      fetchFunction: paginationWithSkeleton.bind(null, data),
      itemsCount: state.count,
      itemsLength: state.actions.length,
      state,
      scrollElement: '.table-action__table'
    });
  };

  /**
   * Полностью очищает строки и состояние пагинации истории действий.
   */
  const clearActions = (): void => {
    filterVersion += 1;
    pageWindow.clear();
    isWindowed.value = false;
    state.isLoading = false;
    state.isPaginating = false;

    // Возвращаем пагинацию к первой странице.
    state.page = 0;

    // Очищаем строки и общее количество записей.
    state.actions = [];
    state.count = 0;

    // Сбрасываем ошибку при полном закрытии или очистке таблицы.
    state.isErrorFetch = false;

    // Удаляем сохраненный запрос, относящийся к очищенным данным.
    retryFetch = null;
  };

  return {
    state: visibleState,
    fetchActions,
    fetchActionsWithSkeleton,
    paginationFetch,
    retryLastFetch,
    clearActions,
    searchString,
    callPagination
  };
};

export default useActionTable;
