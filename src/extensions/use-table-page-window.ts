import {
  getCurrentScope,
  nextTick,
  onScopeDispose,
  shallowReactive
} from 'vue';
import type {
  ITablePageWindow,
  ITablePageWindowAnchor,
  ITablePageWindowOptions,
  ITablePageWindowPage,
  ITablePageWindowRequest,
  ITablePageWindowResult,
  ITablePageWindowSelection,
  ITablePageWindowState,
  TablePageDirection
} from './interface/table-page-window';

const ROW_SELECTOR = '[data-table-page-row]';

/** Находит верхнюю видимую строку в том же контейнере, который отправил scroll. */
const findAnchor = (
  viewport: HTMLElement
): ITablePageWindowAnchor | undefined => {
  const bounds = viewport.getBoundingClientRect();

  for (const row of viewport.querySelectorAll<HTMLElement>(ROW_SELECTOR)) {
    const { top, bottom } = row.getBoundingClientRect();
    if (bottom > bounds.top && top < bounds.bottom) {
      return {
        key: row.dataset.tablePageRow,
        part: row.dataset.tablePageAnchor,
        top
      };
    }
  }

  return undefined;
};

/** Хранит несколько соседних страниц и догружает вытесненные при прокрутке обратно. */
export const useTablePageWindow = <
  TRow,
  TFilters,
  TResult extends ITablePageWindowResult<TRow> = ITablePageWindowResult<TRow>
>(
  options: ITablePageWindowOptions<TRow, TFilters, TResult>
): ITablePageWindow<TRow, TFilters> => {
  const { pageSize, maxPages = 4, fetchPage, rowKey, onPageLoaded } = options;

  if (
    !Number.isInteger(pageSize) ||
    pageSize <= 0 ||
    !Number.isInteger(maxPages) ||
    maxPages < 2
  ) {
    throw new RangeError(
      'Размер страницы должен быть положительным, а окно должно вмещать хотя бы две страницы.'
    );
  }

  const state = shallowReactive<ITablePageWindowState<TRow>>({
    items: [],
    rowOffset: 0,
    endOffset: 0,
    totalCount: 0,
    loader: true,
    loadingDirection: undefined,
    isErrorFetch: false
  });
  let selection: ITablePageWindowSelection<TRow, TFilters> | undefined;
  let viewport: HTMLElement | undefined;
  let lastScrollTop = 0;

  /** Пропускает повторяющиеся ключи, если между запросами строки сдвинулись. */
  const collectRows = (pages: ITablePageWindowPage<TRow>[]): TRow[] => {
    const seen = new Set<string>();

    return pages.flatMap(({ rows }) =>
      rows.filter(row => {
        const key = String(rowKey(row));
        if (seen.has(key)) return false;

        seen.add(key);

        return true;
      })
    );
  };

  /** Применяет страницу к текущей выборке и возвращает видимую строку на место. */
  const loadPage = async (request: ITablePageWindowRequest): Promise<void> => {
    const current = selection;
    if (!current || current.loading) return;

    current.loading = true;
    state.isErrorFetch = false;
    state.loader = !request.direction && !request.reposition;
    state.loadingDirection = request.direction;

    try {
      const response = await fetchPage(request.page, current.filters);
      if (current !== selection) return;

      current.failedRequest = undefined;
      state.totalCount = response.count;
      if (!response.rows.length && request.direction) {
        if (request.direction === 'down') {
          state.totalCount = Math.min(
            state.totalCount,
            request.page * pageSize
          );
        }

        return;
      }

      const page = { number: request.page, rows: response.rows };
      const pages = request.reposition
        ? [page]
        : request.direction === 'up'
          ? [page, ...current.pages].slice(0, maxPages)
          : [...current.pages, page].slice(-maxPages);
      const scrollElement = request.direction ? viewport : undefined;
      const anchor = scrollElement && findAnchor(scrollElement);
      const items = collectRows(pages);

      // Пользователь мог уйти к вытесняемому краю, пока выполнялся запрос.
      if (anchor && !items.some(row => String(rowKey(row)) === anchor.key))
        return;

      onPageLoaded?.(response, request.page);
      if (current !== selection) return;

      current.pages = pages;
      current.lastVisitedPage = Math.max(current.lastVisitedPage, request.page);
      state.rowOffset = pages[0].number * pageSize;
      state.endOffset = state.rowOffset + items.length;
      state.items = items;
      state.loadingDirection = undefined;

      if (!scrollElement) return;

      await nextTick();
      if (current !== selection || scrollElement !== viewport) return;

      if (anchor) {
        // Сравниваем фактическую высоту, в том числе у строк переменного размера.
        const row = Array.from(
          scrollElement.querySelectorAll<HTMLElement>(ROW_SELECTOR)
        ).find(
          element =>
            element.dataset.tablePageRow === anchor.key &&
            element.dataset.tablePageAnchor === anchor.part
        );
        if (row)
          scrollElement.scrollTop +=
            row.getBoundingClientRect().top - anchor.top;
      }

      lastScrollTop = scrollElement.scrollTop;
    } catch {
      if (current !== selection) return;

      current.failedRequest = request;
      state.isErrorFetch = true;
    } finally {
      if (current === selection) {
        current.loading = false;
        state.loader = false;
        state.loadingDirection = undefined;
      }
    }
  };

  /** Очищает выборку и делает незавершённые ответы неактуальными. */
  const clear = (): void => {
    selection = undefined;
    state.items = [];
    state.rowOffset = 0;
    state.endOffset = 0;
    state.totalCount = 0;
    state.loader = false;
    state.loadingDirection = undefined;
    state.isErrorFetch = false;
    if (viewport) viewport.scrollTop = 0;
    viewport = undefined;
    lastScrollTop = 0;
  };

  /** Принимает снимок фильтров и начинает новую выборку с нулевой страницы. */
  const reload = async (filters: TFilters): Promise<void> => {
    clear();
    selection = { filters, pages: [], lastVisitedPage: -1, loading: false };

    await loadPage({ page: 0 });
  };

  /** Повторяет именно тот запрос, который завершился ошибкой. */
  const retry = async (): Promise<void> => {
    if (selection?.failedRequest) await loadPage(selection.failedRequest);
  };

  /** Загружает страницу у указанной границы окна, в том числе из виртуальной сетки. */
  const loadAdjacent = async (direction: TablePageDirection): Promise<void> => {
    const current = selection;
    if (!current?.pages.length || current.loading || current.failedRequest)
      return;

    const first = current.pages[0].number;
    const last = current.pages.at(-1)!.number;
    if (direction === 'up' && first > 0) {
      await loadPage({ page: first - 1, direction });
    } else if (direction === 'down' && state.endOffset < state.totalCount) {
      await loadPage({ page: last + 1, direction });
    }
  };

  /** После перемещения по полосе прокрутки загружает страницу у новой позиции. */
  const showIndex = async (index: number): Promise<void> => {
    const current = selection;
    if (!current?.pages.length || current.loading || current.failedRequest)
      return;
    if (index >= state.rowOffset && index < state.endOffset) return;
    if (!state.totalCount) return;

    const page = Math.floor(
      Math.max(0, Math.min(index, state.totalCount - 1)) / pageSize
    );
    await loadPage({ page, reposition: true });
  };

  /** Выбирает соседнюю страницу у края, к которому движется viewport. */
  const handleScroll = async (event: Event): Promise<void> => {
    const element = event.target;
    if (!(element instanceof HTMLElement)) return;

    const previousTop = viewport === element ? lastScrollTop : 0;
    const top = element.scrollTop;
    viewport = element;
    lastScrollTop = top;
    const current = selection;
    if (
      !current?.pages.length ||
      current.loading ||
      current.failedRequest ||
      top === previousTop
    )
      return;

    const threshold = element.clientHeight * 0.15;
    if (top < previousTop && top <= threshold) {
      await loadAdjacent('up');
    } else if (
      top > previousTop &&
      element.scrollHeight - element.clientHeight - top <= threshold
    ) {
      await loadAdjacent('down');
    }
  };

  /** Восстанавливает просмотренный диапазон для печати или экспорта по запросу. */
  const getVisitedRows = async (): Promise<TRow[] | undefined | null> => {
    const current = selection;
    if (!current) return null;

    const lastPage = Math.min(
      current.lastVisitedPage,
      Math.ceil(state.totalCount / pageSize) - 1
    );
    // undefined означает, что весь диапазон уже отображается. null отменяет подготовку при смене выборки.
    if (current.pages[0]?.number === 0 && lastPage < current.pages.length)
      return undefined;

    const loadedPages = new Map(
      current.pages.map(page => [page.number, page.rows])
    );
    const pages: ITablePageWindowPage<TRow>[] = [];

    for (let page = 0; page <= lastPage; page++) {
      const rows =
        loadedPages.get(page) ?? (await fetchPage(page, current.filters)).rows;
      if (selection !== current) return null;

      pages.push({ number: page, rows });
    }

    return collectRows(pages);
  };

  if (getCurrentScope()) {
    onScopeDispose(() => {
      selection = undefined;
      viewport = undefined;
    });
  }

  return {
    state,
    clear,
    reload,
    retry,
    loadAdjacent,
    showIndex,
    handleScroll,
    getVisitedRows
  };
};
