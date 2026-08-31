import useProductionTaskApi from '@/api/production-task';
import useFilters from '@/extensions/filters/use-filter';
import useSwitch from '@/extensions/use-switch';
import { IExtenstionOptions } from '@/utils/extensions/interface';
import { handlePagination, handleScroll } from '@/utils/pagination';
import {
  GetProductionTaskDtoZodType,
  IPaginationReturnData,
  ProductionTaskListItemZodType,
  StatusProductionTaskEnum,
  StockOrderType
} from '@pksep/zod-shared';
import { computed, onUnmounted, reactive, watch } from 'vue';
import { showMessage } from '@/utils/helpers/show-message';
import { isAbortError } from '@/utils/helpers/is-abort-error';
import mergeProductionTaskRows from './merge-production-task-rows';

const useTaskTable = (
  options?: IExtenstionOptions & {
    filters?: {
      type?: StockOrderType;
      status?: StatusProductionTaskEnum;
      searchString?: string;
    };
  }
) => {
  const productionTaskApi = useProductionTaskApi();
  let activeRequestId = 0;

  const { setQueries } = useFilters();

  const { types, getLabelByValue, handleSwitch } = useSwitch([
    {
      label: 'Все',
      value: null
    },
    {
      label: 'Сборка',
      value: StockOrderType.ass
    },
    {
      label: 'Металлообработка',
      value: StockOrderType.metall
    }
  ]);

  const state = reactive<{
    items: ProductionTaskListItemZodType[];
    count: number;
    isScrolling: boolean;
    page: number;
    status: StatusProductionTaskEnum;
    responsibleUserIds: number[] | number | null;
    productionOperationType: StockOrderType | undefined | null;
    searchValue?: string;
    isCanWatch: boolean;
    isCanPaginate: boolean;
    isFetching: boolean;
    isErrorFetch: boolean;
  }>({
    items: [],
    count: 0,
    isScrolling: false,
    page: 0,
    status: options?.filters?.status || StatusProductionTaskEnum.active,
    responsibleUserIds: null,
    productionOperationType: options?.filters?.type || null,
    searchValue: options?.filters?.searchString || '',
    isCanWatch: true,
    isCanPaginate: false,
    isFetching: false,
    isErrorFetch: false
  });

  const selecteSwitchLabel = computed(() =>
    getLabelByValue(state.productionOperationType)
  );

  watch(
    [() => state.status, () => state.searchValue],
    async () => {
      if (!state.isCanWatch) return;
      // Первая страница заменит строки только после успешного ответа.
      state.page = 0;
      state.isCanPaginate = false;
      await fetchProductionTask();
    },
    {
      deep: true
    }
  );

  /**
   * Подгружает произодственные задания
   * @returns
   */
  const fetchProductionTask = async (): Promise<void> => {
    const func = async (): Promise<void> => {
      // Сохраняем контекст запроса: реактивная страница может измениться до ответа.
      const requestId = ++activeRequestId;
      const requestPage = state.page;
      let shouldContinuePagination = false;

      // Скрываем предыдущую ошибку перед новой попыткой загрузки.
      state.isErrorFetch = false;

      state.isFetching = true;
      try {
        const params: GetProductionTaskDtoZodType = {
          page: requestPage,
          isBan: state.status !== StatusProductionTaskEnum.active,
          responsibleUserIds: [],
          searchValue: state.searchValue,
          responsibleEquipmentIds: []
        };

        if (
          Array.isArray(state.responsibleUserIds) &&
          state.responsibleUserIds.length
        )
          params.responsibleUserIds = state.responsibleUserIds;

        if (state.productionOperationType)
          params.productionOperationType = state.productionOperationType;

        const res =
          await productionTaskApi.fetchGetProductionTaskPagination(params);

        // Устаревший ответ не должен менять строки или состояние нового поиска.
        if (requestId !== activeRequestId) return;

        if (!res) {
          // Показываем штатное уведомление о неуспешной загрузке.
          showMessage('', 'Не удалось загрузить производственные задания', 'e');

          // Сохраняем текущие строки и включаем возможность повторного запроса.
          state.isErrorFetch = true;
          return;
        }

        refreshProductionTaskState(res, requestPage);
        shouldContinuePagination = state.isCanPaginate;
      } catch (error) {
        // Ошибка устаревшего запроса не относится к текущему состоянию таблицы.
        if (requestId !== activeRequestId) return;

        // Отмененный запрос не должен отображаться как ошибка таблицы.
        if (isAbortError(error)) return;

        // При сетевой ошибке сохраняем строки и показываем кнопку обновления.
        state.isErrorFetch = true;
      } finally {
        // Старый запрос не должен снимать skeleton у более нового запроса.
        if (requestId === activeRequestId) state.isFetching = false;
      }

      // После снятия блокировки продолжаем штатное заполнение видимой области.
      if (shouldContinuePagination && requestId === activeRequestId)
        await paginationFetch();
    };

    if (options?.decorators?.fetch) {
      const res = await options.decorators.fetch(func)();

      return res;
    }

    return await func();
  };

  /**
   * Записывает данные производственных заданий в локальное состояние таблицы
   * @param result - результат запроса списка производственных заданий
   * @param requestPage - страница, для которой был выполнен запрос
   */
  const refreshProductionTaskState = (
    result: IPaginationReturnData<ProductionTaskListItemZodType> | null,
    requestPage: number
  ): void => {
    if (!result) return;

    // Решение о добавлении не зависит от страницы, изменившейся во время запроса.
    state.items = mergeProductionTaskRows(
      state.items,
      result.rows,
      requestPage > 0
    );
    state.count = result.count;
  };

  /**
   * Очищает данные пагинации
   * @returns
   */
  const clearPagination = (): void => {
    const func = (): void => {
      // Любой выполняющийся запрос относится к очищенному состоянию и устаревает.
      activeRequestId += 1;
      state.items = [];
      state.count = 0;
      state.page = 0;
    };

    if (options?.decorators?.clearPagination) {
      options.decorators.clearPagination(func)();
      return;
    }

    func();
  };

  /**
   * Сбрасывает состояние таблицы к значениям по умолчанию
   */
  const reset = (): void => {
    clearPagination();
    state.isCanWatch = false;
    state.status = StatusProductionTaskEnum.active;
    state.page = 0;
    state.productionOperationType = null;
    state.searchValue = '';
    state.isCanWatch = true;
  };

  /**
   * Подгружает ещё произодственные задания
   */
  const paginationFetch = async (): Promise<void> => {
    // Не запускаем конкурентную страницу и не изменяем номер без данных для неё.
    if (
      state.isFetching ||
      !state.items.length ||
      state.count <= state.items.length
    )
      return;

    // Блокируем возможность прямой пагинации из-за множества событий.
    state.isCanPaginate = false;
    state.page += 1;
    return await handlePagination({
      fetchFunction: fetchProductionTask,
      itemsCount: state.count,
      itemsLength: state.items.length
    });
  };

  /**
   * Обновляет состояние флага пагинации
   * @param isCanPaginate
   */
  const unmountPaginate = async (isCanPaginate: boolean): Promise<void> => {
    state.isCanPaginate = isCanPaginate;

    // Если пагинация разрешена и не происходит загрузка данных - загружаем данные
    if (isCanPaginate && !state.isFetching) {
      await paginationFetch();
    }
  };

  /**
   * Заменяет значение поиска в состоянии таблицы
   * @param value - строка поиска
   */
  const unmountSearchValue = (value: string): void => {
    state.searchValue = value;
    setQueries({
      q: value
    });
  };

  /**
   * Обрабатывает изменение статуса производственных заданий
   * @param status - выбранный статус
   */
  const unmountChangeStatus = (status: StatusProductionTaskEnum): void => {
    state.status = status;
    setQueries({
      status
    });
  };

  /**
   * Повторяет последний запрос производственных заданий без изменения страницы.
   */
  const unmountRefresh = async (): Promise<void> => {
    // Используем сохраненные страницу, поиск, статус и тип производства.
    await fetchProductionTask();
  };

  /**
   * Обработчик скролла таблицы
   * @param event
   */
  const callPagination = (event: Event): void => {
    handleScroll({
      event,
      fetchFunction: paginationFetch,
      itemsCount: state.count,
      itemsLength: state.items.length,
      state: state,
      scrollElement: '.scroll-wrapper__slot'
    });
  };

  /**
   * Удаляет производственное задание из списка
   * @param id
   */
  const deleteItem = (id: number): void => {
    if (state.status === StatusProductionTaskEnum.active)
      state.items = state.items.filter(item => item.id !== id);
    state.count--;
  };

  onUnmounted(() => {
    reset();
  });

  return {
    clearPagination,
    callPagination,
    fetchProductionTask,
    paginationFetch,
    state,
    unmountSearchValue,
    unmountChangeStatus,
    unmountPaginate,
    unmountRefresh,
    reset,
    deleteItem,
    types,
    getLabelByValue,
    handleSwitch,
    selecteSwitchLabel
  };
};

export default useTaskTable;
