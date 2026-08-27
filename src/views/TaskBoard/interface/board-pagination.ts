/** Унифицированная страница элементов, возвращаемая Board API. */
export interface IBoardListPage<T> {
  items: T[];
  total: number;
  limit: number;
  offset: number;
  hasMore: boolean;
}

/** Ответ списка с поддержкой нового и прежнего контрактов Board API. */
export type TBoardListResponse<T> = IBoardListPage<T> | T[];

/** Полный набор фильтров, который сервер применяет до разбиения задач на страницы. */
export interface ITaskBoardQueryFilters {
  search: string;
  assigneeIds: string[];
  priorities: string[];
  tagIds: string[];
  includeSubtasks: boolean;
}

/** Параметры порционной загрузки задач отдельной колонки. */
export interface IColumnTaskPageQuery extends ITaskBoardQueryFilters {
  limit: number;
  offset: number;
}

/** Состояние уже загруженной части задач одной колонки. */
export interface IColumnTaskPageState {
  total: number;
  loaded: number;
  hasMore: boolean;
  isLoading: boolean;
  initialized: boolean;
  requestId: number;
}

/** Результат поиска задачи по прямой ссылке вместе с её доской и иерархией. */
export interface IBoardTaskLookup<T> {
  task: T;
  tasks: T[];
  boardId: number;
}

/** Видимое пользователю состояние realtime-соединения доски. */
export type TBoardConnectionState =
  | 'connecting'
  | 'connected'
  | 'reconnecting'
  | 'disconnected';
