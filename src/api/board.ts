import boardApi from '@/utils/api/board-api';
import type { ITaskHistoryPage } from '@/views/TaskBoard/interface/task-history';
import type {
  ICreateTaskContentUploadPayload,
  ITaskContentUploadTicket
} from '@/views/TaskBoard/interface/task-content-upload';
import type {
  IBoardListPage,
  IColumnTaskPageQuery,
  TBoardListResponse
} from '@/views/TaskBoard/interface/board-pagination';

export const BOARD_PAYLOAD_LIMIT_BYTES = 50 * 1024 * 1024;
export const BOARD_PAYLOAD_LIMIT_LABEL = '50 МБ';

export interface IBoardActionResult<T = void> {
  ok: boolean;
  message: string;
  data?: T;
  warnings?: string[];
}

export function extractBoardApiError(body: any, fallback: string): string {
  if (!body) return fallback;

  const msg = body.message;
  if (typeof msg === 'string') return msg;
  if (Array.isArray(msg)) return msg.join(', ');
  if (msg && typeof msg === 'object') {
    if (Array.isArray(msg.message)) return msg.message.join(', ');
    if (typeof msg.message === 'string') return msg.message;
  }

  return fallback;
}

export function getBoardPayloadSize(body: Record<string, unknown>): number {
  return new TextEncoder().encode(JSON.stringify(body)).length;
}

export function ensureBoardPayloadWithinLimit(
  body: Record<string, unknown>,
  entityLabel: string
): IBoardActionResult {
  const size = getBoardPayloadSize(body);

  if (size <= BOARD_PAYLOAD_LIMIT_BYTES) {
    return { ok: true, message: '' };
  }

  return {
    ok: false,
    message: `Не удалось сохранить ${entityLabel}: размер запроса превышает ${BOARD_PAYLOAD_LIMIT_LABEL}`
  };
}

const useBoardApi = () => {
  const fetchProjects = () => boardApi.get<any[]>('/projects');
  const fetchUsers = () => boardApi.get<any[]>('/users/list');
  const toggleFavorite = (projectId: number) =>
    boardApi.patch<{ isFavorite: boolean }>(`/projects/${projectId}/favorite`);

  const createProject = (body: Record<string, unknown>) =>
    boardApi.post<any>('/projects', body);
  const checkProjectPrefix = (prefix: string) =>
    boardApi.get<{ available: boolean }>(
      `/projects/check-prefix/${encodeURIComponent(prefix)}`
    );
  const updateProject = (projectId: number, body: Record<string, unknown>) =>
    boardApi.put<any>(`/projects/${projectId}`, body);
  const deleteProject = (projectId: number) =>
    boardApi.delete(`/projects/${projectId}`);
  /** Передаёт серверу полный персональный порядок доступных проектов. */
  const reorderProjects = (ids: number[]) =>
    boardApi.patch('/projects/reorder', { ids });

  const fetchProjectTags = (projectId: number) =>
    boardApi.get<any[]>(`/projects/${projectId}/tags`);
  const createProjectTag = (projectId: number, body: Record<string, unknown>) =>
    boardApi.post<any>(`/projects/${projectId}/tags`, body);
  const updateTag = (tagId: number | string, body: Record<string, unknown>) =>
    boardApi.put<any>(`/tags/${tagId}`, body);
  const deleteTag = (tagId: number | string) =>
    boardApi.delete(`/tags/${tagId}`);

  const fetchProjectInfo = (projectId: number) =>
    boardApi.get<any>(`/projects/${projectId}`);
  const fetchProjectBoards = (projectId: number) =>
    boardApi.get<any[]>(`/projects/${projectId}/boards`);

  /** Загружает ограниченную часть списка досок проекта. */
  const fetchProjectBoardsPage = (
    projectId: number,
    limit: number,
    offset: number
  ) => {
    // Числовые параметры кодируем единообразно для прокси и прямого API.
    const query = new URLSearchParams({
      limit: String(limit),
      offset: String(offset)
    });

    // Сервер дополнительно возвращает total и hasMore для бесконечного списка.
    return boardApi.get<TBoardListResponse<any>>(
      `/projects/${projectId}/boards?${query.toString()}`
    );
  };
  const reorderBoards = (projectId: number, ids: number[]) =>
    boardApi.patch(`/projects/${projectId}/boards/reorder`, { ids });

  const createBoard = (projectId: number, body: Record<string, unknown>) =>
    boardApi.post<any>(`/projects/${projectId}/boards`, body);
  const updateBoard = (boardId: number, body: Record<string, unknown>) =>
    boardApi.put<any>(`/boards/${boardId}`, body);
  const deleteBoard = (boardId: number) =>
    boardApi.delete(`/boards/${boardId}`);

  const fetchBoard = (boardId: number) =>
    boardApi.get<any>(`/boards/${boardId}`);
  const fetchBoardTasks = (boardId: number) =>
    boardApi.get<any[]>(`/boards/${boardId}/tasks`);

  /** Загружает страницу карточек колонки с учётом показа подзадач. */
  const fetchColumnTasksPage = (
    columnId: number,
    options: IColumnTaskPageQuery
  ) => {
    // Offset считается по карточкам выдачи: корням либо задачам вместе с подзадачами.
    const query = new URLSearchParams({
      limit: String(options.limit),
      offset: String(options.offset)
    });

    // Пустую строку не отправляем, чтобы сервер использовал быстрый обычный список.
    if (options.search?.trim()) {
      query.set('search', options.search.trim());
    }
    if (options.assigneeIds.length) {
      query.set('assigneeIds', options.assigneeIds.join(','));
    }
    if (options.priorities.length) {
      query.set('priorities', options.priorities.join(','));
    }
    if (options.tagIds.length) {
      query.set('tagIds', options.tagIds.join(','));
    }
    if (options.includeSubtasks) {
      query.set('includeSubtasks', 'true');
      query.set('flatSubtasks', 'true');
    }

    // Каждая колонка может загружаться независимо от соседних.
    return boardApi.get<IBoardListPage<any>>(
      `/columns/${columnId}/tasks?${query.toString()}`
    );
  };

  /** Загружает задачу по прямой ссылке независимо от текущей страницы списка. */
  const fetchTask = (taskId: number) => boardApi.get<any>(`/tasks/${taskId}`);

  const createColumn = (boardId: number, body: Record<string, unknown>) =>
    boardApi.post<any>(`/boards/${boardId}/columns`, body);
  const updateColumn = (columnId: number, body: Record<string, unknown>) =>
    boardApi.put<any>(`/columns/${columnId}`, body);
  const deleteColumn = (columnId: number) =>
    boardApi.delete(`/columns/${columnId}`);
  const reorderColumns = (boardId: number, ids: number[]) =>
    boardApi.patch(`/boards/${boardId}/columns/reorder`, { ids });

  const createTask = (columnId: number, body: Record<string, unknown>) =>
    boardApi.post<any>(`/columns/${columnId}/tasks`, body);
  const createSubtask = (parentId: number, body: Record<string, unknown>) =>
    boardApi.post<any>(`/tasks/${parentId}/subtasks`, body);
  const updateTask = (taskId: number, body: Record<string, unknown>) =>
    boardApi.put<any>(`/tasks/${taskId}`, body);
  const moveTask = (taskId: number, body: Record<string, unknown>) =>
    boardApi.patch<any>(`/tasks/${taskId}/move`, body);
  const deleteTask = (taskId: number) => boardApi.delete(`/tasks/${taskId}`);
  const createTaskContentUpload = (body: ICreateTaskContentUploadPayload) =>
    boardApi.post<ITaskContentUploadTicket>('/s3/presign', { ...body });

  /**
   * Загружает страницу истории задачи с cursor-пагинацией.
   */
  const fetchTaskHistory = (
    taskId: number,
    beforeId?: number | null,
    limit = 50
  ) => {
    // URLSearchParams гарантирует корректное кодирование query-параметров.
    const query = new URLSearchParams({ limit: String(limit) });

    // Cursor передаём только при запросе следующей страницы.
    if (beforeId) {
      query.set('beforeId', String(beforeId));
    }

    // Возвращаем типизированный ответ Board API.
    return boardApi.get<ITaskHistoryPage>(
      `/tasks/${taskId}/history?${query.toString()}`
    );
  };

  return {
    fetchProjects,
    fetchUsers,
    toggleFavorite,
    createProject,
    checkProjectPrefix,
    updateProject,
    deleteProject,
    reorderProjects,
    fetchProjectTags,
    createProjectTag,
    updateTag,
    deleteTag,
    fetchProjectInfo,
    fetchProjectBoards,
    fetchProjectBoardsPage,
    reorderBoards,
    createBoard,
    updateBoard,
    deleteBoard,
    fetchBoard,
    fetchBoardTasks,
    fetchColumnTasksPage,
    fetchTask,
    createColumn,
    updateColumn,
    deleteColumn,
    reorderColumns,
    createTask,
    createSubtask,
    updateTask,
    moveTask,
    deleteTask,
    createTaskContentUpload,
    fetchTaskHistory
  };
};

export default useBoardApi;
