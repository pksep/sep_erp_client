import { onBeforeUnmount, watch } from 'vue';
import type { ResourceQueueRef } from '@/api/interface/resource-queue-snapshot';
import { handleScroll } from '@/utils/pagination';
import { loadQueueViolationTarget } from '@/components/ProductionTask/utils/load-queue-violation-target';
import type {
  IOperationTaskPagination,
  IOperationTaskPaginationOptions
} from '../interface/operation-task-pagination';

/** Общая пагинация обеих страниц по операции с отменой устаревших ответов. */
export const useOperationTaskPagination = (
  options: IOperationTaskPaginationOptions
): IOperationTaskPagination => {
  const { state } = options;
  let revision = 0;
  let isRefreshing = false;
  let pageRequest: Promise<void> | null = null;
  let scrollRequest: Promise<void> | null = null;

  /** Применяет страницу только к той выборке, для которой она запрашивалась. */
  const append = async (
    page: number,
    currentRevision: number
  ): Promise<void> => {
    const data = await options.getPage(page);
    if (revision !== currentRevision) return;

    // Нарушение проверяется первой страницей; дозагрузка строк сохраняет найденную цель.
    state.data = {
      ...data,
      queueViolation:
        page === 0
          ? data.queueViolation ?? null
          : state.data.queueViolation ?? null
    };
    state.itemsCount = data.count ?? 0;
    state.page = page;
    state.positions = state.positions.concat(
      (data.positions ?? []).map(options.mapPosition)
    );
    options.setTotalTime();
  };

  /**
   * Перечитывает таблицу с возможностью сохранить уже показанные строки.
   * @param preservePosition - Сохраняет строки и текущую позицию при фоновом обновлении.
   */
  const reload = async (preservePosition = false): Promise<void> => {
    const currentRevision = ++revision;
    const lastPage = preservePosition ? state.page : 0;
    pageRequest = null;
    scrollRequest = null;
    isRefreshing = true;
    state.isLoading = !preservePosition;
    state.isPaginating = false;
    state.data.queueViolation = null;

    if (!preservePosition) {
      // При смене фильтра старые строки больше не соответствуют результату.
      state.positions = [];
      state.itemsCount = 0;
      state.page = 0;
    }

    try {
      // Загружаем все ранее показанные страницы параллельно.
      const pages = await Promise.all(
        Array.from({ length: lastPage + 1 }, (_, page) => options.getPage(page))
      );

      if (revision !== currentRevision) return;

      // Применяем ответ целиком, не показывая промежуточный пустой список.
      state.data = {
        ...pages[0],
        queueViolation: pages[0].queueViolation ?? null
      };
      state.itemsCount = pages[0].count ?? 0;
      state.page = pages.reduce(
        (last, data, page) => (data.positions?.length ? page : last),
        0
      );
      state.positions = pages.flatMap(data =>
        (data.positions ?? []).map(options.mapPosition)
      );
      options.setTotalTime();
    } finally {
      if (revision === currentRevision) {
        state.isLoading = false;
        isRefreshing = false;
      }
    }
  };

  /** Переход и обычная прокрутка разделяют запрос следующей страницы. */
  const loadNextPage = async (): Promise<void> => {
    if (pageRequest) return pageRequest;
    if (isRefreshing || state.positions.length >= state.itemsCount) return;

    const currentRevision = revision;
    state.isPaginating = true;
    const request = append(state.page + 1, currentRevision);
    pageRequest = request;
    try {
      await request;
    } finally {
      if (revision === currentRevision) state.isPaginating = false;
      if (pageRequest === request) pageRequest = null;
    }
  };

  /** Неудавшуюся страницу обычного скролла можно повторно запросить. */
  const paginateByScroll = async (): Promise<void> => {
    try {
      await loadNextPage();
    } catch {
      // Номер страницы меняется только после успешного ответа.
    }
  };

  /** Запоминает также восстановление положения скролла после дозагрузки. */
  const callPagination = async (event: Event): Promise<void> => {
    if (isRefreshing || options.isNavigating()) return;
    if (scrollRequest) return scrollRequest;

    const request = handleScroll({
      event,
      fetchFunction: paginateByScroll,
      itemsCount: state.itemsCount,
      itemsLength: state.positions.length,
      state,
      scrollElement: '.scroll-wrapper__slot'
    });
    scrollRequest = request;
    try {
      await request;
    } finally {
      if (scrollRequest === request) scrollRequest = null;
    }
  };

  /** Последовательно находит точную долю в текущем результате по операции. */
  const loadTarget = async (): Promise<ResourceQueueRef | null> => {
    if (isRefreshing) return null;
    const currentRevision = revision;

    return loadQueueViolationTarget({
      getTarget: () => state.data.queueViolation,
      getRows: () =>
        state.positions.map(position => ({
          operationPositionId: position.operationPosId,
          assignmentId: position.assignmentId ?? null
        })),
      getCount: () => state.itemsCount,
      isCurrent: () => revision === currentRevision,
      loadNextPage,
      waitForScroll: () => scrollRequest
    });
  };

  watch(options.getContext, (): void => {
    void reload();
  });
  onBeforeUnmount((): void => {
    revision++;
  });

  return { reload, loadTarget, callPagination };
};
