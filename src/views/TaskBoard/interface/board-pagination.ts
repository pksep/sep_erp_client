import type { TBoardArchiveMode } from './archive';

/** Унифицированная страница элементов, возвращаемая Board API. */
export interface IBoardListPage<T> {
  items: T[];
  total: number;
  /** В плоской выдаче отдельно сохраняет прежний счётчик родительских задач доски. */
  rootTotal?: number;
  limit: number;
  offset: number;
  hasMore: boolean;
}

/** Ответ списка с поддержкой нового и прежнего контрактов Board API. */
export type TBoardListResponse<T> = IBoardListPage<T> | T[];

/** Полный набор фильтров, который сервер применяет до разбиения задач на страницы. */
export interface ITaskBoardQueryFilters {
  startDateFrom?: string;
  startDateTo?: string;
  dueDateFrom?: string;
  dueDateTo?: string;
  search: string;
  assigneeIds: string[];
  creatorIds: string[];
  priorities: string[];
  tagIds: string[];
  includeSubtasks: boolean;
  archive?: TBoardArchiveMode;
}

/** Параметры порционной загрузки задач отдельной колонки. */
export interface IColumnTaskPageQuery extends ITaskBoardQueryFilters {
  limit: number;
  offset: number;
}

/** Состояние уже загруженной части задач одной колонки. */
export interface IColumnTaskPageState {
  /** Карточки страницы; общий кэш также содержит подзадачи и открытые по ссылке задачи. */
  taskIds: number[];
  total: number;
  rootTotal?: number;
  loaded: number;
  hasMore: boolean;
  isLoading: boolean;
  initialized: boolean;
  requestId: number;
  error?: string;
  /** Ненулевой идентификатор блокирует догрузку хвоста во время сверки нескольких страниц. */
  refreshRequestId?: number;
}

/** Результат поиска задачи по прямой ссылке вместе с её расположением и иерархией. */
export interface IBoardTaskLookup<T> {
  task: T;
  tasks: T[];
  projectId: number;
  boardId: number;
  boardArchived?: boolean;
}

/** Видимое пользователю состояние realtime-соединения доски. */
export type TBoardConnectionState =
  | 'connecting'
  | 'connected'
  | 'reconnecting'
  | 'disconnected';
