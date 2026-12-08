import boardApi from '@/utils/api/board-api';
import {
  TASK_DESCRIPTION_MAX_LENGTH,
  TASK_DESCRIPTION_LENGTH_MESSAGE
} from '@/views/TaskBoard/utils/task-description';
import type { IExecutorBoardTaskPage } from '@/views/Production/ProductionTask/interface/executor-board-tasks';
import type { IExecutorWorkloadTask } from '@/components/ProductionTask/Workload/interface/board-task-workload';
import type { IPersonalCommentCounters } from '@/components/Comments/interfaces/comment-counter';
import type {
  IPersonalTaskPage,
  TPersonalTaskScope,
  IPersonalTaskQuery
} from '@/views/TaskBoard/interface/personal-task';
import type { TBoardArchiveMode } from '@/views/TaskBoard/interface/archive';
import type { ITaskBoardColumn } from '@/stores/interface/task-board';
import type { IProjectBoardColumnCatalog } from '@/views/TaskBoard/interface/project-task-permissions';
import type {
  IGanttProjectQuery,
  IGanttProjectSnapshot
} from '@/views/TaskBoard/interface/projects-gantt';
import type { ITaskHistoryPage } from '@/views/TaskBoard/interface/task-history';
import type {
  ITaskActivityCounts,
  ITaskActivityPage,
  ITaskActivityQuery,
  ITaskActivityReadTarget,
  ITaskActivityReadResult
} from '@/views/TaskBoard/interface/task-activity';
import type {
  ICreateTaskTimeEntryPayload,
  ITaskTimeEntry,
  ITaskTimeEntryPage
} from '@/views/TaskBoard/interface/task-time';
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

import type { IBoardActionResult } from '@/api/interface/board';
export type { IBoardActionResult } from '@/api/interface/board';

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
  // Совпадает с серверной валидацией и защищает также восстановленный черновик.
  if (
    typeof body.description === 'string' &&
    Array.from(body.description).length > TASK_DESCRIPTION_MAX_LENGTH
  ) {
    return { ok: false, message: TASK_DESCRIPTION_LENGTH_MESSAGE };
  }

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
  /** Читает пакет назначений для видимых ресурсов через общую авторизацию Board. */
  const fetchExecutorWorkload = (
    erpUserIds: number[] | undefined,
    start: string,
    end: string,
    debtBefore?: string,
    onlyProductionProjects?: boolean
  ): ReturnType<typeof boardApi.get<IExecutorWorkloadTask[]>> => {
    const query = new URLSearchParams({
      start,
      end
    });

    // Без фильтра Board возвращает также назначения сотрудников без операций ПЗ.
    if (erpUserIds) query.set('erpUserIds', erpUserIds.join(','));
    if (debtBefore) query.set('debtBefore', debtBefore);
    if (onlyProductionProjects) query.set('onlyProductionProjects', 'true');

    return boardApi.get<IExecutorWorkloadTask[]>(
      `/tasks/executor-workload?${query.toString()}`
    );
  };

  /** Читает персональную ленту из канонической истории задач. */
  const fetchTaskActivity = (
    query: ITaskActivityQuery = {}
  ): ReturnType<typeof boardApi.get<ITaskActivityPage>> =>
    boardApi.get<ITaskActivityPage>(
      `/activity/task-feed?limit=20&scope=${query.scope ?? 'mine'}${query.beforeId ? `&beforeId=${query.beforeId}` : ''}${query.afterId !== undefined ? `&afterId=${query.afterId}` : ''}`
    );

  /** Получает счётчики всех доступных проектов одним запросом. */
  const fetchTaskActivityCounts = (): ReturnType<
    typeof boardApi.get<ITaskActivityCounts>
  > => boardApi.get<ITaskActivityCounts>('/activity/task-feed/counts');

  /** Прочтение ограничено событиями, существовавшими при выборе задачи. */
  const readTaskActivity = (
    target: ITaskActivityReadTarget
  ): ReturnType<typeof boardApi.patch<ITaskActivityReadResult>> =>
    boardApi.patch<ITaskActivityReadResult>('/activity/task-feed/read', {
      ...target
    });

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

  /** Читает расположение архивных карточек всех досок текущего проекта. */
  const fetchArchivedTaskColumns = (
    projectId: number
  ): ReturnType<typeof boardApi.get<ITaskBoardColumn[]>> =>
    boardApi.get<ITaskBoardColumn[]>(
      `/projects/${projectId}/archived-task-columns`
    );

  /** Читает названия колонок для формы проекта тем же списком досок. */
  const fetchProjectBoardsWithColumnTitles = (
    projectId: number
  ): ReturnType<typeof boardApi.get<IProjectBoardColumnCatalog[]>> =>
    boardApi.get<IProjectBoardColumnCatalog[]>(
      `/projects/${projectId}/boards?includeColumnTitles=true`
    );

  /** Отбирает исполнителей на сервере, не скачивая полные карточки всех досок. */
  const fetchProjectGantt = (
    projectId: number,
    options: IGanttProjectQuery
  ): ReturnType<typeof boardApi.get<IGanttProjectSnapshot>> => {
    const query = new URLSearchParams();
    if (options.assigneeIds.length) {
      query.set('assigneeIds', options.assigneeIds.join(','));
    }
    if (options.summaryOnly) query.set('summaryOnly', 'true');

    const suffix = query.size ? `?${query.toString()}` : '';

    return boardApi.get<IGanttProjectSnapshot>(
      `/projects/${projectId}/gantt${suffix}`
    );
  };

  /** Загружает ограниченную часть списка досок проекта. */
  const fetchProjectBoardsPage = (
    projectId: number,
    limit: number,
    offset: number,
    archive: TBoardArchiveMode = 'active'
  ) => {
    // Числовые параметры кодируем единообразно для прокси и прямого API.
    const query = new URLSearchParams({
      limit: String(limit),
      offset: String(offset)
    });
    if (archive === 'archived') query.set('archive', archive);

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

  /** Возвращает доску и задачи через одну серверную операцию. */
  const restoreBoard = (
    boardId: number
  ): ReturnType<typeof boardApi.post<Record<string, unknown>>> =>
    boardApi.post(`/boards/${boardId}/restore`);

  const fetchBoard = (boardId: number) =>
    boardApi.get<any>(`/boards/${boardId}`);
  const fetchBoardTasks = (boardId: number) =>
    boardApi.get<any[]>(`/boards/${boardId}/tasks`);

  /** Загружает страницу карточек колонки с учётом показа подзадач. */
  const fetchColumnTasksPage = (
    columnId: number,
    options: IColumnTaskPageQuery
  ): ReturnType<
    typeof boardApi.get<IBoardListPage<Record<string, unknown>>>
  > => {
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
    if (options.creatorIds.length) {
      query.set('creatorIds', options.creatorIds.join(','));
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
    if (options.archive === 'archived') query.set('archive', 'archived');
    // Каждая граница независима: допустим период только «от» или только «до».
    for (const key of [
      'startDateFrom',
      'startDateTo',
      'dueDateFrom',
      'dueDateTo'
    ] as const) {
      if (options[key]) query.set(key, options[key]);
    }

    // Каждая колонка может загружаться независимо от соседних.
    return boardApi.get<IBoardListPage<Record<string, unknown>>>(
      `/columns/${columnId}/tasks?${query.toString()}`
    );
  };

  /** Загружает задачу по прямой ссылке независимо от текущей страницы списка. */
  const fetchTask = (taskId: number) => boardApi.get<any>(`/tasks/${taskId}`);

  /** Сортировка и персональный отбор применяются сервером до пагинации. */
  const fetchPersonalTasks = (
    scope: TPersonalTaskScope,
    offset: number,
    limit = 50,
    options: IPersonalTaskQuery = {}
  ): ReturnType<typeof boardApi.get<IPersonalTaskPage>> => {
    const query = new URLSearchParams({
      scope,
      offset: String(offset),
      limit: String(limit)
    });

    // Каждый набор отправляется целиком, чтобы отбор выполнялся до пагинации.
    for (const field of ['columnIds', 'projectIds', 'assigneeIds'] as const) {
      const ids = options[field];
      if (ids?.length) query.set(field, ids.join(','));
    }
    if (options.search) query.set('search', options.search);
    if (offset === 0) query.set('includeColumnOptions', 'true');
    if (options.sort) {
      query.set('sortBy', options.sort.field);
      query.set('sortDirection', options.sort.descending ? 'desc' : 'asc');
    }

    return boardApi.get<IPersonalTaskPage>(
      `/tasks/personal?${query.toString()}`
    );
  };

  /** Читает назначения исполнителя ERP, сохраняя серверные права текущего читателя. */
  const fetchExecutorTasks = (
    erpUserId: number,
    offset = 0,
    limit = 100
  ): ReturnType<typeof boardApi.get<IExecutorBoardTaskPage>> => {
    // ERP ID передаём отдельно: внутренний ID Board может отличаться.
    const query = new URLSearchParams({
      erpUserId: String(erpUserId),
      offset: String(offset),
      limit: String(limit)
    });

    return boardApi.get<IExecutorBoardTaskPage>(
      `/tasks/by-executor?${query.toString()}`
    );
  };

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

  /** Возвращает задачу вместе с подзадачами в её исходное расположение. */
  const restoreTask = (
    taskId: number
  ): ReturnType<typeof boardApi.post<Record<string, unknown>>> =>
    boardApi.post(`/tasks/${taskId}/restore`);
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

  /** Загружает страницу записей фактического времени задачи. */
  const fetchTaskTimeEntries = (
    taskId: number,
    beforeId?: number | null,
    limit = 50
  ): Promise<{ ok: boolean; status: number; data: ITaskTimeEntryPage }> => {
    const query = new URLSearchParams({ limit: String(limit) });

    if (beforeId) {
      query.set('beforeId', String(beforeId));
    }

    return boardApi.get<ITaskTimeEntryPage>(
      `/tasks/${taskId}/time-entries?${query.toString()}`
    );
  };

  /** Загружает фактическое время доступных проектов за выбранный период. */
  const fetchTimeReport = (
    start: string,
    end: string,
    beforeId?: number | null
  ): Promise<{ ok: boolean; status: number; data: unknown }> => {
    const query = new URLSearchParams({ start, end, limit: '500' });
    if (beforeId) query.set('beforeId', String(beforeId));

    return boardApi.get(`/tasks/time-report?${query.toString()}`);
  };

  /** Добавляет фактическое время выполнения задачи. */
  const createTaskTimeEntry = (
    taskId: number,
    body: ICreateTaskTimeEntryPayload
  ): Promise<{ ok: boolean; status: number; data: ITaskTimeEntry }> =>
    boardApi.post<ITaskTimeEntry>(`/tasks/${taskId}/time-entries`, body);

  /** Добавляет время сотруднику без связи с задачей. */
  const createStandaloneTimeEntry = (
    body: ICreateTaskTimeEntryPayload
  ): Promise<{ ok: boolean; status: number; data: ITaskTimeEntry }> =>
    boardApi.post<ITaskTimeEntry>('/time-entries', body);

  /** Читает самостоятельные записи с теми же границами и курсором, что время задач. */
  const fetchStandaloneTimeReport = (
    start: string,
    end: string,
    beforeId?: number | null
  ): Promise<{ ok: boolean; status: number; data: unknown }> => {
    const query = new URLSearchParams({ start, end, limit: '500' });

    if (beforeId) query.set('beforeId', String(beforeId));

    return boardApi.get(`/time-entries?${query}`);
  };

  return {
    createStandaloneTimeEntry,
    fetchStandaloneTimeReport,
    fetchTaskActivity,
    /** Метаданные всего списка без загрузки комментариев каждой задачи. */
    fetchPersonalCommentCounters: (
      scope: TPersonalTaskScope
    ): Promise<{
      ok: boolean;
      status: number;
      data: IPersonalCommentCounters;
    }> =>
      boardApi.get<IPersonalCommentCounters>(
        `/tasks/personal/comment-counters?scope=${scope}`
      ),
    /** Читатель определяется сессией сервера, не передаваем пользовательский ID. */
    readTaskComments: (
      taskId: number
    ): Promise<{
      ok: boolean;
      status: number;
      data: IPersonalCommentCounters;
    }> =>
      boardApi.post<IPersonalCommentCounters>(
        `/tasks/${taskId}/comments/read`,
        {}
      ),
    fetchTaskActivityCounts,
    readTaskActivity,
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
    fetchArchivedTaskColumns,
    fetchProjectBoardsWithColumnTitles,
    fetchProjectGantt,
    fetchProjectBoardsPage,
    reorderBoards,
    createBoard,
    updateBoard,
    deleteBoard,
    restoreBoard,
    fetchBoard,
    fetchBoardTasks,
    fetchColumnTasksPage,
    fetchTask,
    fetchPersonalTasks,
    fetchExecutorTasks,
    fetchExecutorWorkload,
    createColumn,
    updateColumn,
    deleteColumn,
    reorderColumns,
    createTask,
    createSubtask,
    updateTask,
    moveTask,
    deleteTask,
    restoreTask,
    createTaskContentUpload,
    fetchTaskHistory,
    fetchTaskTimeEntries,
    fetchTimeReport,
    createTaskTimeEntry
  };
};

export default useBoardApi;
