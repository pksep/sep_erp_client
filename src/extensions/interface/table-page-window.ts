export interface ITablePageWindowResult<TRow> {
  rows: TRow[];
  count: number;
}

export type TablePageDirection = 'up' | 'down';

export interface ITablePageWindowRequest {
  page: number;
  direction?: TablePageDirection;
  reposition?: boolean;
}

export interface ITablePageWindowPage<TRow> {
  number: number;
  rows: TRow[];
}

export interface ITablePageWindowSelection<TRow, TFilters> {
  filters: TFilters;
  pages: ITablePageWindowPage<TRow>[];
  lastVisitedPage: number;
  loading: boolean;
  failedRequest?: ITablePageWindowRequest;
}

export interface ITablePageWindowAnchor {
  key: string;
  part?: string;
  top: number;
}

export interface ITablePageWindowOptions<
  TRow,
  TFilters,
  TResult extends ITablePageWindowResult<TRow>
> {
  pageSize: number;
  maxPages?: number;
  rowKey(row: TRow): string | number;
  fetchPage(
    page: number,
    filters: TFilters
  ): Promise<TResult & ITablePageWindowResult<TRow>>;
  onPageLoaded?(result: TResult, page: number): void;
}

export interface ITablePageWindowState<TRow> {
  items: TRow[];
  rowOffset: number;
  endOffset: number;
  totalCount: number;
  loader: boolean;
  loadingDirection: TablePageDirection | undefined;
  isErrorFetch: boolean;
}

export interface ITablePageWindow<TRow, TFilters> {
  state: Readonly<ITablePageWindowState<TRow>>;
  clear(): void;
  reload(filters: TFilters): Promise<void>;
  retry(): Promise<void>;
  loadAdjacent(direction: TablePageDirection): Promise<void>;
  showIndex(index: number): Promise<void>;
  handleScroll(event: Event): Promise<void>;
  getVisitedRows(): Promise<TRow[] | undefined | null>;
}
