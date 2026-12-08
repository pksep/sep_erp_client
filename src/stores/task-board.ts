import { createRequestLimiter } from '@/utils/request-limiter';
import { acceptHMRUpdate, defineStore } from 'pinia';
import type { IColumnUpdatePayload } from '@/views/TaskBoard/interface/column-status';
import { normalizeColumnStatus } from '@/views/TaskBoard/utils/column-status';
import { normalizeColumnMovePermission } from '@/views/TaskBoard/utils/column-permissions';
import type { TBoardArchiveMode } from '@/views/TaskBoard/interface/archive';
import type {
  IPendingTaskField,
  ITaskApiPayload
} from '@/views/TaskBoard/interface/task-autosave';
import type { IBoardForm } from '@/views/TaskBoard/interface/board-modal';
import type { IBoardUserAvailabilityEvent } from '@/views/TaskBoard/interface/user-availability';
import useBoardApi, {
  ensureBoardPayloadWithinLimit,
  extractBoardApiError
} from '@/api/board';
import type { IBoardActionResult } from '@/api/interface/board';
import type {
  IBoardTagItem,
  IBoardUserOption
} from '@/stores/interface/task-board-projects';
import type {
  ITaskMovedEvent,
  ITaskRelocatedEvent
} from '@/views/TaskBoard/interface/task-location';
import type {
  IBoardTaskLookup,
  IColumnTaskPageState,
  ITaskBoardQueryFilters
} from '@/views/TaskBoard/interface/board-pagination';
import type { ITaskAttributeDefinition } from '@/views/TaskBoard/interface/task-attribute';
import type { IProjectTaskPermissions } from '@/views/TaskBoard/interface/project-task-permissions';
import { normalizeTaskEntity } from '@/views/TaskBoard/utils/task-entity';

import type {
  ITaskBoardBoard,
  ITaskBoardColumn,
  ITaskBoardTask,
  ITaskFormPayload
} from '@/stores/interface/task-board';
export type {
  ITaskBoardBoard,
  ITaskBoardColumn,
  ITaskBoardTask,
  ITaskFormPayload
} from '@/stores/interface/task-board';

const boardApi = useBoardApi();
const limitColumnRequest = createRequestLimiter(4);
// Одна очередь на задачу упорядочивает правки из карточки, модалки и подзадач.
const taskUpdateQueues = new Map<number, Promise<void>>();
const pendingTaskFields = new Map<number, Map<string, IPendingTaskField>>();
let columnRefreshRequestId = 0;
const COLUMN_ORDER_STORAGE_PREFIX = 'task-board-column-order:';

/** Создаёт независимое пустое состояние фильтров для новой доски или проекта. */
function createEmptyTaskQueryFilters(): ITaskBoardQueryFilters {
  return {
    search: '',
    assigneeIds: [],
    creatorIds: [],
    priorities: [],
    tagIds: [],
    includeSubtasks: false
  };
}

/** Нормализует фильтры, чтобы одинаковый выбор имел одинаковую сигнатуру запроса. */
function normalizeTaskQueryFilters(
  filters: ITaskBoardQueryFilters
): ITaskBoardQueryFilters {
  /** Удаляет дубли и стабилизирует порядок значений внутри одной группы. */
  const uniqueSorted = (values: string[]): string[] =>
    [...new Set(values.map(value => String(value)))].sort((left, right) =>
      left.localeCompare(right)
    );

  return {
    search: filters.search.trim(),
    assigneeIds: uniqueSorted(filters.assigneeIds),
    creatorIds: uniqueSorted(filters.creatorIds),
    priorities: uniqueSorted(filters.priorities),
    tagIds: uniqueSorted(filters.tagIds),
    includeSubtasks: filters.includeSubtasks,
    archive: filters.archive ?? 'active',
    startDateFrom: filters.startDateFrom,
    startDateTo: filters.startDateTo,
    dueDateFrom: filters.dueDateFrom,
    dueDateTo: filters.dueDateTo
  };
}

/** Возвращает ключ набора фильтров для отбрасывания устаревших HTTP-ответов. */
function getTaskQuerySignature(filters: ITaskBoardQueryFilters): string {
  return JSON.stringify(normalizeTaskQueryFilters(filters));
}

function mapBoard(board: any): ITaskBoardBoard {
  return {
    // Старые доски наследуют участников проекта; [] — явно очищенный отдельный состав.
    membersIds: Array.isArray(board.membersIds)
      ? board.membersIds.map(String)
      : null,
    isArchived: Boolean(board.deletedAt),
    id: board.id,
    title: board.title,
    createdAt: board.createdAt,
    tasksCount: Number(board.tasksCount) || 0,
    startDate: board.startDate ? new Date(board.startDate) : null,
    endDate: board.endDate ? new Date(board.endDate) : null
  };
}

function toColumnOrder(value: unknown, fallback: number): number {
  const normalized = Number(value);
  return Number.isFinite(normalized) ? normalized : fallback;
}

function mapColumn(column: any, fallbackOrder = 0): ITaskBoardColumn {
  return {
    movePermission: normalizeColumnMovePermission(column.movePermission),
    id: column.id,
    title: column.title,
    color: column.color || '',
    status: normalizeColumnStatus(column.status),
    boardId: column.boardId,
    order: toColumnOrder(column.order ?? column.position, fallbackOrder)
  };
}

/** Сохраняет метаданные HTTP; события без счётчика не стирают его подтверждённое значение. */
function mapTask(task: any): ITaskBoardTask {
  return {
    // WebSocket-снимки задач могут не содержать количество комментариев.
    ...(Number.isSafeInteger(task.commentsCount) && task.commentsCount >= 0
      ? { commentsCount: task.commentsCount }
      : {}),
    linkedEntity: normalizeTaskEntity(task.linkedEntity),
    isArchived: Boolean(task.deletedAt),
    id: task.id,
    taskNumber: task.taskNumber,
    createdById: Number(task.createdById),
    controllerIds: (task.controllerIds ?? [task.createdById]).map(String),
    responsibleIds: (task.responsibleIds ?? []).map(String),
    timeNormMinutes: task.timeNormMinutes ?? null,
    title: task.title,
    description: task.description || '',
    assigneeIds: (task.assignees || task.taskAssignees || []).map(
      (assignee: any) => String(assignee.userId)
    ),
    priority: task.priority || '',
    tags: (task.tags || task.taskTags || []).map((tag: any) =>
      String(tag.projectTagId)
    ),
    dueDate: task.dueDate ? new Date(task.dueDate) : null,
    startDate: new Date(task.startDate || task.createdAt || Date.now()),
    customAttributeValues: { ...(task.customAttributeValues || {}) },
    approvalStatus: task.approvalStatus || '',
    columnId: task.columnId,
    order: task.order,
    parentTaskId: task.parentTaskId || null,
    updatedAt: task.updatedAt
  };
}

// Диаграмма использует тот же снимок задачи, что карточки и списочный вид.
export { mapTask as mapTaskBoardTask };

function cloneTask(task: ITaskBoardTask): ITaskBoardTask {
  return {
    ...task,
    linkedEntity: normalizeTaskEntity(task.linkedEntity),
    controllerIds: [...(task.controllerIds ?? [String(task.createdById)])],
    responsibleIds: [...(task.responsibleIds ?? [])],
    assigneeIds: [...task.assigneeIds],
    tags: [...task.tags],
    dueDate: task.dueDate ? new Date(task.dueDate) : null,
    startDate: new Date(task.startDate),
    customAttributeValues: { ...task.customAttributeValues }
  };
}

/** Обновляет существующую задачу, сохраняя её реактивную ссылку для открытых компонентов. */
function mergeTaskSnapshot(
  target: ITaskBoardTask,
  source: ITaskBoardTask
): ITaskBoardTask {
  // Поздний ответ HTTP не откатывает уже полученное более новое событие.
  if (
    target.updatedAt &&
    source.updatedAt &&
    Date.parse(target.updatedAt) > Date.parse(source.updatedAt)
  )
    return target;
  const snapshot = cloneTask(source);
  // HTTP и WebSocket могут принести один снимок: неизменные массивы не перерисовывают карточки.
  for (const field of Object.keys(snapshot) as (keyof ITaskBoardTask)[]) {
    const pending = pendingTaskFields.get(target.id)?.get(field);
    if (pending) pending.confirmed = snapshot[field];
    const value = pending ? pending.value : snapshot[field];
    const current = target[field];
    const equal =
      Array.isArray(current) && Array.isArray(value)
        ? current.length === value.length &&
          current.every((item, i) => item === value[i])
        : current instanceof Date && value instanceof Date
          ? current.getTime() === value.getTime()
          : current === value;
    if (!equal) (target as any)[field] = value;
  }
  return target;
}

function cloneTasks(tasks: ITaskBoardTask[]): ITaskBoardTask[] {
  return tasks.map(cloneTask);
}

function mapTaskList(tasks: any[]): ITaskBoardTask[] {
  return tasks.flatMap(task => [
    mapTask(task),
    ...((task.subtasks || []) as any[]).map(mapTask)
  ]);
}

function getTaskHierarchyIds(
  tasks: ITaskBoardTask[],
  rootTaskId: number
): number[] {
  const ids = new Set<number>([rootTaskId]);
  let parents = [rootTaskId];

  while (parents.length) {
    const children = tasks.filter(
      task => task.parentTaskId !== null && parents.includes(task.parentTaskId)
    );
    parents = children.map(task => task.id).filter(id => !ids.has(id));
    parents.forEach(id => ids.add(id));
  }

  return [...ids];
}

function mapBoardTag(tag: any): IBoardTagItem {
  return {
    value: String(tag.id),
    label: tag.label,
    color: tag.color,
    bg: '#E8EEFF',
    description: tag.description || ''
  };
}

function mapBoardUser(user: any): IBoardUserOption {
  const login = user.login || user.initial || `User ${user.id}`;
  const fullName = user.initial || login;
  const serviceNumber = user.serviceNumber || user.tabel || '';

  return {
    fullName,
    hint: login,
    image: typeof user.image === 'string' && user.image ? user.image : null,
    key: String(user.id),
    serviceNumber,
    value: login
  };
}

/** Преобразует выбранных пользователей в серверные ID без перезаписи отсутствующих полей. */
function buildTaskPayload(payload: Partial<ITaskFormPayload>): ITaskApiPayload {
  return {
    title: payload.title,
    ...(payload.linkedEntity !== undefined
      ? { linkedEntity: normalizeTaskEntity(payload.linkedEntity) }
      : {}),
    // Не добавляем отсутствующие поля обратно: update API использует PATCH-семантику.
    ...(payload.description !== undefined
      ? { description: payload.description }
      : {}),
    ...(payload.priority !== undefined ? { priority: payload.priority } : {}),
    ...(payload.approvalStatus !== undefined
      ? { approvalStatus: payload.approvalStatus }
      : {}),
    ...(payload.dueDate !== undefined ? { dueDate: payload.dueDate } : {}),
    ...(payload.startDate !== undefined
      ? { startDate: payload.startDate }
      : {}),
    ...(payload.customAttributeValues !== undefined
      ? {
          customAttributeValues: Object.fromEntries(
            Object.entries(payload.customAttributeValues).map(([id, value]) => [
              id,
              Array.isArray(value)
                ? value.map(item => Number(item))
                : value instanceof Date
                  ? value.toISOString()
                  : value
            ])
          )
        }
      : {}),
    ...(payload.controllerIds !== undefined
      ? { controllerIds: payload.controllerIds.map(Number) }
      : {}),
    ...(payload.responsibleIds !== undefined
      ? { responsibleIds: payload.responsibleIds.map(Number) }
      : {}),
    ...(payload.timeNormMinutes !== undefined
      ? { timeNormMinutes: payload.timeNormMinutes }
      : {}),
    ...(payload.assigneeIds !== undefined
      ? { assigneeIds: payload.assigneeIds.map(Number) }
      : {}),
    ...(payload.tags !== undefined ? { tagIds: payload.tags.map(Number) } : {})
  };
}

function getColumnOrderStorageKey(boardId: number) {
  return `${COLUMN_ORDER_STORAGE_PREFIX}${boardId}`;
}

function readStoredColumnOrder(boardId: number): number[] {
  if (typeof window === 'undefined') {
    return [];
  }

  try {
    const rawValue = window.localStorage.getItem(
      getColumnOrderStorageKey(boardId)
    );
    if (!rawValue) {
      return [];
    }

    const parsed = JSON.parse(rawValue);
    return Array.isArray(parsed)
      ? parsed
          .map(value => Number(value))
          .filter(value => Number.isInteger(value) && value > 0)
      : [];
  } catch {
    return [];
  }
}

function writeStoredColumnOrder(boardId: number, ids: number[]) {
  if (typeof window === 'undefined') {
    return;
  }

  try {
    window.localStorage.setItem(
      getColumnOrderStorageKey(boardId),
      JSON.stringify(ids)
    );
  } catch {
    // ignore storage write errors
  }
}

function orderColumnsByIds(columns: ITaskBoardColumn[], ids: number[]) {
  if (!ids.length) {
    return columns;
  }

  const idsSet = new Set(ids);
  const ordered = ids
    .map(id => columns.find(column => column.id === id))
    .filter(Boolean) as ITaskBoardColumn[];
  const missing = columns.filter(column => !idsSet.has(column.id));

  return [...ordered, ...missing];
}

function normalizeColumns(rawColumns: any[], boardId: number) {
  const mapped = rawColumns.map((column, index) => mapColumn(column, index));
  const hasExplicitOrder = rawColumns.some(
    column =>
      column?.order !== undefined ||
      column?.position !== undefined ||
      column?.sortOrder !== undefined
  );

  if (hasExplicitOrder) {
    return [...mapped].sort(
      (left, right) => left.order - right.order || left.id - right.id
    );
  }

  return orderColumnsByIds(mapped, readStoredColumnOrder(boardId));
}

export const useTaskBoardStore = defineStore('task_board', {
  state: () => ({
    currentProjectId: null as number | null,
    selectedBoardId: null as number | null,
    boards: [] as ITaskBoardBoard[],
    boardArchiveMode: 'active' as TBoardArchiveMode,
    archiveOverviewError: '',
    columns: [] as ITaskBoardColumn[],
    tasks: [] as ITaskBoardTask[],
    projectPrefix: '',
    taskPermissions: null as IProjectTaskPermissions | null,
    taskAttributeDefinitions: [] as ITaskAttributeDefinition[],
    projectTags: [] as IBoardTagItem[],
    usersOptions: [] as IBoardUserOption[],
    boardLoadRequestId: 0,
    boardsLoadRequestId: 0,
    projectContextRevision: 0,
    boardsTotal: 0,
    boardsHasMore: false,
    boardsLoading: false,
    taskSnapshotRevision: 0,
    taskMembershipRevision: 0,
    columnCatalogRevision: 0,
    taskFilters: createEmptyTaskQueryFilters(),
    columnPageStates: {} as Record<number, IColumnTaskPageState>
  }),
  getters: {
    getColumnTasks: state => {
      const columns = new Map<number, ITaskBoardTask[]>();
      const memberships = new Map(
        Object.entries(state.columnPageStates).map(([id, page]) => [
          Number(id),
          new Set(page.taskIds)
        ])
      );
      for (const task of state.tasks) {
        if (
          task.columnId === null ||
          task.parentTaskId ||
          (memberships.has(task.columnId) &&
            !memberships.get(task.columnId)!.has(task.id))
        )
          continue;
        const column = columns.get(task.columnId) ?? [];
        column.push(task);
        columns.set(task.columnId, column);
      }
      columns.forEach(column => column.sort((a, b) => a.order - b.order));
      return (columnId: number) => columns.get(columnId) ?? [];
    },
    isArchiveOverview: state =>
      state.boardArchiveMode === 'archived' && state.selectedBoardId === null,
    boardColumns(): ITaskBoardColumn[] {
      return this.isArchiveOverview
        ? this.columns
        : this.columns.filter(
            column => column.boardId === this.selectedBoardId
          );
    }
  },
  actions: {
    resetProjectState() {
      this.projectContextRevision += 1;
      this.boardArchiveMode = 'active';
      this.archiveOverviewError = '';
      // Инвалидируем незавершённую загрузку предыдущей доски.
      this.boardLoadRequestId += 1;
      this.boardsLoadRequestId += 1;
      this.selectedBoardId = null;
      this.boards = [];
      this.boardsTotal = 0;
      this.boardsHasMore = false;
      this.boardsLoading = false;
      this.columns = [];
      this.tasks = [];
      this.taskFilters = createEmptyTaskQueryFilters();
      this.columnPageStates = {};
      this.projectPrefix = '';
      this.taskPermissions = null;
      this.taskAttributeDefinitions = [];
      this.projectTags = [];
      this.usersOptions = [];
    },

    syncSelectedBoardTasksCount() {
      if (!this.selectedBoardId) {
        return;
      }

      const selectedBoard = this.boards.find(
        board => board.id === this.selectedBoardId
      );
      const columnStates = this.columns
        .filter(column => column.boardId === this.selectedBoardId)
        .map(column => this.columnPageStates[column.id]);

      // Частично загруженные карточки не должны уменьшать серверный счётчик доски.
      if (
        selectedBoard &&
        columnStates.length > 0 &&
        columnStates.every(page => page?.initialized)
      ) {
        selectedBoard.tasksCount = columnStates.reduce(
          (total, page) => total + (page.rootTotal ?? page.total),
          0
        );
      }
    },

    /** Создаёт начальное состояние страницы задач для новой колонки. */
    ensureColumnPageState(columnId: number): IColumnTaskPageState {
      // Состояние хранится отдельно, потому что колонки прокручиваются независимо.
      if (!this.columnPageStates[columnId]) {
        this.columnPageStates[columnId] = {
          taskIds: [],
          total: 0,
          loaded: 0,
          hasMore: true,
          isLoading: false,
          initialized: false,
          requestId: 0
        };
      }

      // Возвращаем реактивный объект Pinia для последующих точечных обновлений.
      return this.columnPageStates[columnId];
    },

    persistColumnOrder(boardId = this.selectedBoardId) {
      if (!boardId) {
        return;
      }

      writeStoredColumnOrder(
        boardId,
        this.columns
          .filter(column => column.boardId === boardId)
          .map(column => column.id)
      );
    },

    async loadProjectInfo(
      projectId: number
    ): Promise<IBoardActionResult<string>> {
      this.currentProjectId = projectId;
      const contextRevision = this.projectContextRevision;

      try {
        const { ok, data } = await boardApi.fetchProjectInfo(projectId);
        if (
          contextRevision !== this.projectContextRevision ||
          this.currentProjectId !== projectId
        ) {
          return { ok: true, message: '', data: this.projectPrefix };
        }
        if (!ok) {
          return {
            ok: false,
            message: 'Произошла ошибка при получении информации о проекте'
          };
        }

        this.projectPrefix = data?.prefix || '';
        this.taskPermissions = data?.taskPermissions ?? null;
        this.taskAttributeDefinitions = Array.isArray(
          data?.taskAttributeDefinitions
        )
          ? data.taskAttributeDefinitions.map(
              (definition: ITaskAttributeDefinition) => ({
                id: String(definition.id),
                name: String(definition.name),
                type: definition.type
              })
            )
          : [];
        return { ok: true, message: '', data: this.projectPrefix };
      } catch {
        return {
          ok: false,
          message: 'Произошла ошибка при получении информации о проекте'
        };
      }
    },

    async loadProjectTags(
      projectId: number
    ): Promise<IBoardActionResult<IBoardTagItem[]>> {
      const contextRevision = this.projectContextRevision;

      try {
        const { ok, data } = await boardApi.fetchProjectTags(projectId);
        if (
          contextRevision !== this.projectContextRevision ||
          this.currentProjectId !== projectId
        ) {
          return { ok: true, message: '', data: this.projectTags };
        }
        if (!ok || !Array.isArray(data)) {
          return {
            ok: false,
            message: 'Произошла ошибка при получении тегов проекта'
          };
        }

        this.projectTags = data.map(mapBoardTag);
        return { ok: true, message: '', data: this.projectTags };
      } catch {
        return {
          ok: false,
          message: 'Произошла ошибка при получении тегов проекта'
        };
      }
    },

    async loadUsers(): Promise<IBoardActionResult<IBoardUserOption[]>> {
      const contextRevision = this.projectContextRevision;

      try {
        const { ok, data } = await boardApi.fetchUsers();
        if (contextRevision !== this.projectContextRevision) {
          return { ok: true, message: '', data: this.usersOptions };
        }
        if (!ok || !Array.isArray(data)) {
          return {
            ok: false,
            message: 'Произошла ошибка при получении пользователей'
          };
        }

        this.usersOptions = data.map(mapBoardUser);
        return { ok: true, message: '', data: this.usersOptions };
      } catch {
        return {
          ok: false,
          message: 'Произошла ошибка при получении пользователей'
        };
      }
    },

    /** Загружает полный список для прежних потребителей вне страницы канбана. */
    async loadBoards(
      projectId: number
    ): Promise<IBoardActionResult<ITaskBoardBoard[]>> {
      this.currentProjectId = projectId;

      try {
        const { ok, data } = await boardApi.fetchProjectBoards(projectId);
        if (!ok || !Array.isArray(data)) {
          return { ok: false, message: 'Произошла ошибка при получении досок' };
        }

        // Календарь и модальные окна пока используют прежний полный контракт.
        this.boards = data.map(mapBoard);
        this.boardsTotal = this.boards.length;
        this.boardsHasMore = false;
        if (this.boards.length && !this.selectedBoardId) {
          const boardResult = await this.selectBoard(this.boards[0].id, true);
          if (!boardResult.ok) {
            return { ok: false, message: boardResult.message };
          }
        }

        if (!this.boards.length) {
          this.selectedBoardId = null;
          this.columns = [];
          this.tasks = [];
        }
        return { ok: true, message: '', data: this.boards };
      } catch {
        return { ok: false, message: 'Произошла ошибка при получении досок' };
      }
    },

    /** Загружает первую или следующую часть списка досок страницы канбана. */
    async loadBoardsPage(
      projectId: number,
      limit = 1,
      reset = true
    ): Promise<IBoardActionResult<ITaskBoardBoard[]>> {
      this.currentProjectId = projectId;
      const requestId = reset
        ? ++this.boardsLoadRequestId
        : this.boardsLoadRequestId;
      const offset = reset ? 0 : this.boards.length;

      // Повторный scroll во время активного запроса не должен создавать дубли.
      if (this.boardsLoading && !reset) {
        return { ok: true, message: '', data: this.boards };
      }

      this.boardsLoading = true;

      try {
        const { ok, data } = await boardApi.fetchProjectBoardsPage(
          projectId,
          Math.max(1, limit),
          offset,
          this.boardArchiveMode
        );
        if (requestId !== this.boardsLoadRequestId) {
          return { ok: true, message: '', data: this.boards };
        }
        const isLegacyResponse = Array.isArray(data);
        if (!ok || !data || (!isLegacyResponse && !Array.isArray(data.items))) {
          return { ok: false, message: 'Произошла ошибка при получении досок' };
        }

        // Старый Board API игнорирует пагинацию и возвращает полный массив.
        const responseItems = isLegacyResponse ? data : data.items;
        const mappedBoards = responseItems.map(mapBoard);
        const nextBoards = reset
          ? mappedBoards
          : [...this.boards, ...mappedBoards];
        // Защищаем список от повторов при пересечении запросов после изменения данных.
        this.boards = nextBoards.filter(
          (board, index, source) =>
            source.findIndex(item => item.id === board.id) === index
        );
        this.boardsTotal = isLegacyResponse ? mappedBoards.length : data.total;
        this.boardsHasMore = isLegacyResponse ? false : data.hasMore;

        if (
          this.selectedBoardId &&
          !this.boards.some(board => board.id === this.selectedBoardId)
        ) {
          this.selectedBoardId = null;
          if (this.isArchiveOverview) {
            const overview = await this.selectArchiveOverview();
            if (!overview.ok) return { ok: false, message: overview.message };
          }
        }

        if (
          this.boards.length &&
          !this.selectedBoardId &&
          !this.isArchiveOverview
        ) {
          // В архиве первым выбран общий раздел, независимо от пагинации реальных досок.
          const boardResult = await this.selectBoard(
            this.boards[0].id,
            isLegacyResponse
          );
          if (!boardResult.ok) {
            return { ok: false, message: boardResult.message };
          }
        }

        if (!this.boards.length && !this.isArchiveOverview) {
          this.columns = [];
          this.tasks = [];
        }

        return { ok: true, message: '', data: this.boards };
      } catch {
        return { ok: false, message: 'Произошла ошибка при получении досок' };
      } finally {
        // Только актуальный запрос управляет индикатором текущего списка.
        if (requestId === this.boardsLoadRequestId) {
          this.boardsLoading = false;
        }
      }
    },

    /** Загружает следующую часть досок, если сервер сообщает о продолжении. */
    async loadMoreBoards(
      limit: number
    ): Promise<IBoardActionResult<ITaskBoardBoard[]>> {
      // Без проекта или продолжения сетевой запрос не требуется.
      if (!this.currentProjectId || !this.boardsHasMore) {
        return { ok: true, message: '', data: this.boards };
      }

      // Сохраняем уже показанные элементы и добавляем следующую порцию.
      return await this.loadBoardsPage(this.currentProjectId, limit, false);
    },

    /** Перезагружает уже видимый объём досок после операций изменения. */
    async reloadLoadedBoards(): Promise<IBoardActionResult<ITaskBoardBoard[]>> {
      // Минимум одна запись нужна, чтобы корректно определить пустой проект.
      if (!this.currentProjectId) {
        return { ok: false, message: 'Проект не выбран' };
      }

      // Не уменьшаем уже раскрытый пользователем список.
      return await this.loadBoardsPage(
        this.currentProjectId,
        Math.max(1, this.boards.length),
        true
      );
    },

    /** Догружает полный список перед операцией, которой нужен глобальный порядок. */
    async loadAllBoards(): Promise<IBoardActionResult<ITaskBoardBoard[]>> {
      // Сортировка должна отправить серверу id всех досок, включая ещё не показанные.
      while (this.boardsHasMore) {
        const result = await this.loadMoreBoards(100);
        if (!result.ok) {
          return result;
        }
      }

      // Возвращаем полный локальный список после завершения всех страниц.
      return { ok: true, message: '', data: this.boards };
    },

    async selectBoard(
      boardId: number,
      loadAllTasks = false
    ): Promise<IBoardActionResult<ITaskBoardTask[]>> {
      this.selectedBoardId = boardId;
      return await this.loadBoardData(boardId, loadAllTasks);
    },

    async loadBoardData(
      boardId: number,
      loadAllTasks = false
    ): Promise<IBoardActionResult<ITaskBoardTask[]>> {
      const requestId = ++this.boardLoadRequestId;

      try {
        // Канбан получает только структуру, старые потребители могут запросить все карточки.
        const [boardResult, tasksResult] = await Promise.all([
          boardApi.fetchBoard(boardId),
          loadAllTasks
            ? boardApi.fetchBoardTasks(boardId)
            : Promise.resolve(null)
        ]);

        // Более поздний выбор доски не должен быть перезаписан старым ответом.
        if (
          requestId !== this.boardLoadRequestId ||
          this.selectedBoardId !== boardId
        ) {
          return { ok: true, message: '', data: this.tasks };
        }

        if (!boardResult.ok) {
          return {
            ok: false,
            message: 'Произошла ошибка при получении данных доски'
          };
        }

        if (loadAllTasks && !tasksResult?.ok) {
          return {
            ok: false,
            message: 'Произошла ошибка при получении задач'
          };
        }

        this.columns = normalizeColumns(
          boardResult.data?.columns || [],
          boardId
        );
        this.tasks =
          loadAllTasks && Array.isArray(tasksResult?.data)
            ? mapTaskList(tasksResult.data)
            : [];
        this.taskFilters = createEmptyTaskQueryFilters();
        this.columnPageStates = Object.fromEntries(
          this.columns.map(column => [
            column.id,
            {
              taskIds: loadAllTasks
                ? this.tasks
                    .filter(
                      task => task.columnId === column.id && !task.parentTaskId
                    )
                    .map(task => task.id)
                : [],
              total: loadAllTasks
                ? this.tasks.filter(
                    task => task.columnId === column.id && !task.parentTaskId
                  ).length
                : 0,
              loaded: loadAllTasks
                ? this.tasks.filter(
                    task => task.columnId === column.id && !task.parentTaskId
                  ).length
                : 0,
              hasMore: !loadAllTasks,
              isLoading: false,
              initialized: loadAllTasks,
              requestId: 0
            }
          ])
        );
        this.persistColumnOrder(boardId);

        return { ok: true, message: '', data: this.tasks };
      } catch {
        // Ошибка устаревшего запроса не относится к уже выбранной доске.
        if (
          requestId !== this.boardLoadRequestId ||
          this.selectedBoardId !== boardId
        ) {
          return { ok: true, message: '', data: this.tasks };
        }

        return { ok: false, message: 'Произошла ошибка при загрузке доски' };
      }
    },

    /** Загружает страницу задач одной колонки и объединяет её с показанными карточками. */
    async loadColumnTasks(
      columnId: number,
      limit: number,
      options: {
        reset?: boolean;
        preserveVisible?: boolean;
        refreshTaskIds?: number[];
        filters?: ITaskBoardQueryFilters;
      } = {}
    ): Promise<IBoardActionResult<ITaskBoardTask[]>> {
      const page = this.ensureColumnPageState(columnId);
      const reset = options.reset ?? false;
      const activeFilters = normalizeTaskQueryFilters(
        options.filters ?? this.taskFilters
      );
      const filterSignature = getTaskQuerySignature(activeFilters);

      // Один и тот же хвост списка не запрашиваем параллельно несколько раз.
      if (page.isLoading && !reset) {
        return { ok: true, message: '', data: this.tasks };
      }

      const requestId = ++page.requestId;
      const boardRequestId = this.boardLoadRequestId;
      const snapshotRevision = this.taskSnapshotRevision;
      const offset = reset ? 0 : page.loaded;
      page.isLoading = true;
      page.error = undefined;
      if (reset && !options.preserveVisible) {
        // Скрываем прежний результат фильтра, сохраняя сущности для открытых карточек и родителей.
        page.taskIds = [];
        page.loaded = 0;
        page.hasMore = true;
        page.initialized = false;
      }

      try {
        const response = await limitColumnRequest(async () => {
          // Состояние фиксируется до очереди, устаревший запрос не отправляется.
          if (
            requestId !== page.requestId ||
            boardRequestId !== this.boardLoadRequestId ||
            snapshotRevision !== this.taskSnapshotRevision ||
            !this.columns.some(column => column.id === columnId) ||
            filterSignature !== getTaskQuerySignature(this.taskFilters)
          )
            return undefined;

          return boardApi.fetchColumnTasksPage(columnId, {
            limit: Math.min(100, Math.max(1, limit)),
            offset,
            ...activeFilters
          });
        });
        if (!response) return { ok: true, message: '', data: this.tasks };
        const { ok, data } = response;

        // Ответ старого фильтра или ранее выбранной доски не меняет текущий экран.
        if (
          requestId !== page.requestId ||
          boardRequestId !== this.boardLoadRequestId ||
          snapshotRevision !== this.taskSnapshotRevision ||
          !this.columns.some(column => column.id === columnId) ||
          filterSignature !== getTaskQuerySignature(this.taskFilters)
        ) {
          return { ok: true, message: '', data: this.tasks };
        }

        if (!ok || !data || !Array.isArray(data.items)) {
          page.error = 'Не удалось загрузить задачи колонки';
          return {
            ok: false,
            message: 'Не удалось загрузить задачи колонки'
          };
        }

        const mappedTasks = mapTaskList(data.items);
        const reusableTasks = new Map<number, ITaskBoardTask>(
          this.tasks.map(task => [task.id, task])
        );
        const reconciledTasks = mappedTasks.map(task => {
          // Совпавшая задача обновляется на месте, новая получает отдельный объект.
          const existingTask = reusableTasks.get(task.id);
          return existingTask ? mergeTaskSnapshot(existingTask, task) : task;
        });
        // Колонка владеет списком карточек, а не общими сущностями: здесь могут быть дети другой колонки.
        reconciledTasks.forEach(task => reusableTasks.set(task.id, task));
        this.tasks = [...reusableTasks.values()];
        const receivedTaskIds = data.items.map(task => Number(task.id));
        if (options.refreshTaskIds) {
          options.refreshTaskIds.push(...receivedTaskIds);
        } else
          page.taskIds = [
            ...new Set([...(reset ? [] : page.taskIds), ...receivedTaskIds])
          ];
        page.total = data.total;
        page.rootTotal = data.rootTotal;
        page.loaded = data.offset + data.items.length;
        page.hasMore = data.hasMore;
        page.initialized = true;
        this.syncSelectedBoardTasksCount();

        return { ok: true, message: '', data: reconciledTasks };
      } catch {
        if (requestId === page.requestId)
          page.error = 'Не удалось загрузить задачи колонки';
        return { ok: false, message: 'Не удалось загрузить задачи колонки' };
      } finally {
        // Более свежий запрос самостоятельно завершит свой индикатор.
        if (requestId === page.requestId) {
          page.isLoading = false;
        }
      }
    },

    /** Сбрасывает все колонки и запрашивает объём под их текущую высоту. */
    async reloadVisibleColumns(
      capacities: Record<number, number>,
      filters: ITaskBoardQueryFilters,
      preserveVisible = false
    ): Promise<IBoardActionResult<ITaskBoardTask[]>> {
      // Фильтры становятся частью состояния, чтобы следующие страницы использовали тот же запрос.
      this.taskFilters = normalizeTaskQueryFilters(filters);
      const results = await Promise.all(
        this.columns.map(async column => {
          const requestedCount = Math.max(1, capacities[column.id] || 1);
          const page = this.ensureColumnPageState(column.id);
          const refreshId = ++columnRefreshRequestId;
          const boardRequestId = this.boardLoadRequestId;
          const revision = this.taskSnapshotRevision;
          const signature = getTaskQuerySignature(this.taskFilters);
          const previousPage = {
            loaded: page.loaded,
            total: page.total,
            rootTotal: page.rootTotal,
            hasMore: page.hasMore,
            initialized: page.initialized
          };
          const refreshTaskIds = preserveVisible ? ([] as number[]) : undefined;
          page.refreshRequestId = refreshId;
          let complete = false;
          try {
            let result = await this.loadColumnTasks(column.id, requestedCount, {
              reset: true,
              preserveVisible,
              refreshTaskIds,
              filters: this.taskFilters
            });
            // Сверка владеет всей последовательностью: watcher прокрутки не перехватывает вторую порцию.
            while (
              result.ok &&
              page.hasMore &&
              page.loaded < requestedCount &&
              boardRequestId === this.boardLoadRequestId &&
              revision === this.taskSnapshotRevision &&
              signature === getTaskQuerySignature(this.taskFilters) &&
              page.refreshRequestId === refreshId
            ) {
              const previousLoaded = page.loaded;
              result = await this.loadColumnTasks(
                column.id,
                requestedCount - previousLoaded,
                { refreshTaskIds }
              );
              if (page.loaded <= previousLoaded) break;
            }
            complete =
              result.ok &&
              (!page.hasMore || page.loaded >= requestedCount) &&
              boardRequestId === this.boardLoadRequestId &&
              revision === this.taskSnapshotRevision &&
              signature === getTaskQuerySignature(this.taskFilters) &&
              page.refreshRequestId === refreshId;
            // До получения всех порций список остаётся прежним: высота и прокрутка не скачут после первых 100 строк.
            if (complete && refreshTaskIds)
              page.taskIds = [...new Set(refreshTaskIds)];
            return result;
          } finally {
            if (page.refreshRequestId === refreshId) {
              if (!complete && preserveVisible)
                Object.assign(page, previousPage);
              page.refreshRequestId = 0;
            }
          }
        })
      );
      const failed = results.find(result => !result.ok);

      // Единая ошибка позволяет странице показать уведомление, не скрывая успешные колонки.
      return failed
        ? { ok: false, message: failed.message }
        : { ok: true, message: '', data: this.tasks };
    },

    /** Сохраняет фильтры для последующих страниц только что добавленных колонок. */
    setTaskFilters(filters: ITaskBoardQueryFilters): void {
      this.taskFilters = normalizeTaskQueryFilters(filters);
    },

    /** Сверяет структуру после пропущенных событий, сохраняя уже открытые карточки. */
    async refreshBoardStructure(): Promise<IBoardActionResult> {
      const boardId = this.selectedBoardId;
      const projectId = this.currentProjectId;
      const revision = this.boardLoadRequestId;
      try {
        let columns: ITaskBoardColumn[];
        if (boardId) {
          const result = await boardApi.fetchBoard(boardId);
          if (!result.ok) throw new Error();
          columns = normalizeColumns(result.data?.columns || [], boardId);
        } else {
          if (!projectId || !this.isArchiveOverview)
            return { ok: true, message: '' };
          const result = await boardApi.fetchArchivedTaskColumns(projectId);
          if (!result.ok || !Array.isArray(result.data)) throw new Error();
          columns = result.data.map((column, index) => ({
            ...mapColumn(column, index),
            boardTitle: column.boardTitle,
            boardArchived: column.boardArchived
          }));
        }

        // Запоздалый ответ из другой доски или другого проекта больше не применим.
        if (this.boardLoadRequestId !== revision)
          return { ok: true, message: '' };
        this.archiveOverviewError = '';
        this.columns = columns;
        const columnIds = new Set(this.columns.map(column => column.id));
        Object.keys(this.columnPageStates).forEach(id => {
          if (!columnIds.has(Number(id)))
            delete this.columnPageStates[Number(id)];
        });
        this.columns.forEach(column => this.ensureColumnPageState(column.id));
        return { ok: true, message: '' };
      } catch {
        if (this.boardLoadRequestId !== revision)
          return { ok: true, message: '' };
        if (this.isArchiveOverview) {
          this.archiveOverviewError = 'Не удалось загрузить архивные задачи';
          return { ok: false, message: this.archiveOverviewError };
        }
        return { ok: false, message: 'Не удалось обновить структуру доски' };
      }
    },

    /** Находит задачу и её доску независимо от загруженных страниц колонок. */
    async fetchTaskById(
      taskId: number
    ): Promise<IBoardActionResult<IBoardTaskLookup<ITaskBoardTask>>> {
      try {
        const result = await boardApi.fetchTask(taskId);
        const boardId = Number(result.data?.column?.boardId);
        if (!result.ok || !Number.isInteger(boardId)) {
          return { ok: false, message: `Задача #${taskId} не найдена` };
        }

        const isCurrentProjectBoard = this.boards.some(
          board => board.id === boardId
        );
        let boardArchived = Boolean(
          this.boards.find(board => board.id === boardId)?.isArchived
        );
        let projectId = isCurrentProjectBoard
          ? Number(this.currentProjectId)
          : NaN;

        // При открытии по ссылке список досок ещё пуст, поэтому читаем владельца целевой доски.
        if (!Number.isInteger(projectId)) {
          const boardResult = await boardApi.fetchBoard(boardId);
          boardArchived = Boolean(boardResult.data?.deletedAt);
          projectId = Number(boardResult.data?.projectId);
          if (!boardResult.ok || !Number.isInteger(projectId)) {
            return {
              ok: false,
              message: `Не удалось определить расположение задачи #${taskId}`
            };
          }
        }

        let rawRootTask = result.data;
        // Для ссылки на подзадачу дополнительно получаем родителя и соседнюю иерархию.
        if (result.data?.parentTaskId) {
          const parentResult = await boardApi.fetchTask(
            result.data.parentTaskId
          );
          if (parentResult.ok && parentResult.data) {
            rawRootTask = parentResult.data;
          }
        }

        const mappedTasks = mapTaskList([rawRootTask]);
        // У архивного ребёнка активный родитель может не включать его в обычные связи.
        if (!mappedTasks.some(task => task.id === taskId))
          mappedTasks.push(mapTask(result.data));
        const targetTask = mappedTasks.find(task => task.id === taskId);
        if (!targetTask) {
          return { ok: false, message: `Задача #${taskId} не найдена` };
        }

        // Возвращаем данные без изменения текущей доски; выбор выполнит страница.
        return {
          ok: true,
          message: '',
          data: {
            task: targetTask,
            tasks: mappedTasks,
            projectId,
            boardId,
            boardArchived
          }
        };
      } catch {
        return { ok: false, message: `Задача #${taskId} не найдена` };
      }
    },

    async createBoard(payload: IBoardForm): Promise<IBoardActionResult> {
      if (!this.currentProjectId) {
        return { ok: false, message: 'Проект не выбран' };
      }

      try {
        const sourceBoardId = this.selectedBoardId;
        const result = await boardApi.createBoard(this.currentProjectId, {
          title: payload.name,
          startDate: payload.startDate,
          endDate: payload.endDate,
          ...(payload.membersIds !== undefined
            ? { membersIds: payload.membersIds.map(Number) }
            : {}),
          ...(sourceBoardId ? { sourceBoardId } : {})
        });

        if (!result.ok) {
          return { ok: false, message: 'Не удалось создать доску' };
        }

        // Созданная доска должна появиться сразу, даже если её позиция за текущей страницей.
        const createdBoard = mapBoard(result.data);
        this.boards.push(createdBoard);
        this.boardsTotal += 1;
        this.selectedBoardId = createdBoard.id;
        const boardResult = await this.loadBoardData(createdBoard.id);

        return boardResult.ok ? { ok: true, message: '' } : boardResult;
      } catch {
        return { ok: false, message: 'Не удалось создать доску' };
      }
    },

    async updateBoard(
      boardId: number,
      payload: IBoardForm
    ): Promise<IBoardActionResult> {
      if (!this.currentProjectId) {
        return { ok: false, message: 'Проект не выбран' };
      }

      try {
        const result = await boardApi.updateBoard(boardId, {
          title: payload.name,
          startDate: payload.startDate,
          endDate: payload.endDate,
          ...(payload.membersIds !== undefined
            ? { membersIds: payload.membersIds.map(Number) }
            : {})
        });

        if (!result.ok) {
          return { ok: false, message: 'Не удалось обновить доску' };
        }

        return await this.reloadLoadedBoards();
      } catch {
        return { ok: false, message: 'Не удалось обновить доску' };
      }
    },

    async deleteBoard(boardId: number): Promise<IBoardActionResult> {
      if (!this.currentProjectId) {
        return { ok: false, message: 'Проект не выбран' };
      }

      try {
        const result = await boardApi.deleteBoard(boardId);
        if (!result.ok) {
          return { ok: false, message: 'Не удалось удалить доску' };
        }

        return await this.reloadLoadedBoards();
      } catch {
        return { ok: false, message: 'Не удалось удалить доску' };
      }
    },

    /** Открывает общий архив, сохраняя исходные ID досок, колонок и задач. */
    async selectArchiveOverview(): Promise<IBoardActionResult> {
      this.boardLoadRequestId += 1;
      this.selectedBoardId = null;
      this.archiveOverviewError = '';
      this.columns = [];
      this.tasks = [];
      this.columnPageStates = {};
      this.taskFilters = {
        ...createEmptyTaskQueryFilters(),
        archive: 'archived'
      };

      return this.refreshBoardStructure();
    },

    /** Переключает список досок, сохраняя стандартную пагинацию и защиту от старых ответов. */
    async setBoardArchiveMode(
      mode: TBoardArchiveMode,
      openOverview = true
    ): Promise<IBoardActionResult> {
      this.boardArchiveMode = mode;
      this.boardLoadRequestId += 1;
      this.selectedBoardId = null;
      this.columns = [];
      this.tasks = [];
      this.boards = [];
      this.columnPageStates = {};

      if (mode === 'archived' && openOverview) {
        const [boards, overview] = await Promise.all([
          this.reloadLoadedBoards(),
          this.selectArchiveOverview()
        ]);

        return boards.ok ? overview : { ok: false, message: boards.message };
      }
      return this.reloadLoadedBoards();
    },

    /** Возвращает доску из архива и сразу открывает её среди активных. */
    async restoreBoard(boardId: number): Promise<IBoardActionResult> {
      const result = await boardApi.restoreBoard(boardId);
      if (!result.ok)
        return {
          ok: false,
          message: extractBoardApiError(
            result.data,
            'Не удалось вернуть доску из архива'
          )
        };
      this.boardArchiveMode = 'active';
      this.selectedBoardId = null;
      const boardsResult = await this.reloadLoadedBoards();
      if (!boardsResult.ok) return boardsResult;
      // Восстановленная доска может быть за пределами первой страницы.
      // Не добавляем её в обход пагинации: это сдвинуло бы offset и пропустило соседнюю доску.
      if (!this.boards.some(board => board.id === boardId)) {
        const allBoardsResult = await this.loadAllBoards();
        if (!allBoardsResult.ok) return allBoardsResult;
      }

      return this.selectBoard(boardId);
    },

    /** Перезагружает архив после восстановления, не оставляя в нём активную карточку. */
    async restoreTask(taskId: number): Promise<IBoardActionResult> {
      const result = await boardApi.restoreTask(taskId);
      if (!result.ok)
        return {
          ok: false,
          message: extractBoardApiError(
            result.data,
            'Не удалось вернуть задачу из архива'
          )
        };

      return { ok: true, message: '' };
    },

    async reorderBoards(
      dragIndex: number,
      dropIndex: number
    ): Promise<IBoardActionResult> {
      if (!this.currentProjectId || dragIndex === dropIndex) {
        return { ok: true, message: '' };
      }

      // Сервер сохраняет абсолютный порядок, поэтому перед DnD нужен полный список.
      const allBoardsResult = await this.loadAllBoards();
      if (!allBoardsResult.ok) {
        return allBoardsResult;
      }

      const boards = [...this.boards];
      const [moved] = boards.splice(dragIndex, 1);
      boards.splice(dropIndex, 0, moved);
      this.boards = boards;

      try {
        const result = await boardApi.reorderBoards(
          this.currentProjectId,
          this.boards.map(board => board.id)
        );

        if (!result.ok) {
          return { ok: false, message: 'Не удалось сохранить порядок досок' };
        }

        return { ok: true, message: '' };
      } catch {
        return { ok: false, message: 'Не удалось сохранить порядок досок' };
      }
    },

    async createColumn(title: string): Promise<IBoardActionResult> {
      if (!this.selectedBoardId) {
        return { ok: false, message: 'Доска не выбрана' };
      }

      try {
        const result = await boardApi.createColumn(this.selectedBoardId, {
          title
        });
        if (!result.ok) {
          return { ok: false, message: 'Не удалось создать колонку' };
        }

        // Новая пустая колонка добавляется без повторной загрузки всей доски.
        this.applyColumnCreated(result.data);
        return { ok: true, message: '' };
      } catch {
        return { ok: false, message: 'Не удалось создать колонку' };
      }
    },

    async updateColumn(
      columnId: number,
      payload: IColumnUpdatePayload
    ): Promise<IBoardActionResult> {
      try {
        const column = this.columns.find(item => item.id === columnId);
        // Выбор статуса не перезаписывает название или цвет из устаревшего снимка.
        const requestPayload =
          payload.status !== undefined || payload.movePermission !== undefined
            ? { ...payload }
            : {
                title: payload.title ?? column?.title ?? '',
                color: payload.color ?? column?.color ?? ''
              };
        const result = await boardApi.updateColumn(columnId, requestPayload);
        if (!result.ok) {
          return {
            ok: false,
            message:
              payload.movePermission !== undefined
                ? 'Не удалось обновить разрешение колонки'
                : payload.status !== undefined
                  ? 'Не удалось обновить статус колонки'
                  : payload.color !== undefined
                    ? 'Не удалось обновить цвет колонки'
                    : 'Не удалось обновить название колонки'
          };
        }

        this.applyColumnUpdated({ id: columnId, ...payload });

        return { ok: true, message: '' };
      } catch {
        return {
          ok: false,
          message:
            payload.movePermission !== undefined
              ? 'Не удалось обновить разрешение колонки'
              : payload.status !== undefined
                ? 'Не удалось обновить статус колонки'
                : payload.color !== undefined
                  ? 'Не удалось обновить цвет колонки'
                  : 'Не удалось обновить название колонки'
        };
      }
    },

    async deleteColumn(columnId: number): Promise<IBoardActionResult> {
      try {
        const result = await boardApi.deleteColumn(columnId);
        if (!result.ok) {
          return { ok: false, message: 'Не удалось удалить колонку' };
        }

        this.applyColumnDeleted({ id: columnId });
        return { ok: true, message: '' };
      } catch {
        return { ok: false, message: 'Не удалось удалить колонку' };
      }
    },

    async reorderColumns(
      draggedId: number,
      targetId: number
    ): Promise<IBoardActionResult> {
      if (!this.selectedBoardId || draggedId === targetId) {
        return { ok: true, message: '' };
      }

      const fromIndex = this.columns.findIndex(
        column => column.id === draggedId
      );
      const toIndex = this.columns.findIndex(column => column.id === targetId);

      if (fromIndex === -1 || toIndex === -1) {
        return { ok: false, message: 'Не удалось сохранить порядок колонок' };
      }

      const previousColumns = [...this.columns];
      const columns = [...this.columns];
      const [moved] = columns.splice(fromIndex, 1);
      columns.splice(toIndex, 0, moved);
      this.columns = columns.map((column, index) => ({
        ...column,
        order: index
      }));

      try {
        const result = await boardApi.reorderColumns(
          this.selectedBoardId,
          this.columns.map(column => column.id)
        );

        if (!result.ok) {
          this.columns = previousColumns;
          return { ok: false, message: 'Не удалось сохранить порядок колонок' };
        }

        this.persistColumnOrder();
        return { ok: true, message: '' };
      } catch {
        this.columns = previousColumns;
        return { ok: false, message: 'Не удалось сохранить порядок колонок' };
      }
    },

    async createTask(
      columnId: number,
      payload: ITaskFormPayload
    ): Promise<IBoardActionResult<ITaskBoardTask>> {
      try {
        const requestBody = buildTaskPayload(payload);
        const limitResult = ensureBoardPayloadWithinLimit(
          requestBody,
          'задачу'
        );
        if (!limitResult.ok) {
          return {
            ok: false,
            message: limitResult.message,
            warnings: limitResult.warnings
          };
        }

        const result = await boardApi.createTask(columnId, requestBody);
        if (!result.ok) {
          return {
            ok: false,
            message: extractBoardApiError(
              result.data,
              'Не удалось сохранить задачу'
            )
          };
        }

        if (this.columns.some(column => column.id === columnId)) {
          this.applyTaskCreated(result.data);
        }

        return { ok: true, message: '', data: mapTask(result.data) };
      } catch {
        return { ok: false, message: 'Не удалось сохранить задачу' };
      }
    },

    async createSubtask(parentId: number, payload: ITaskFormPayload) {
      try {
        const requestBody = buildTaskPayload(payload);
        const limitResult = ensureBoardPayloadWithinLimit(
          requestBody,
          'подзадачу'
        );
        if (!limitResult.ok) {
          return limitResult;
        }

        const result = await boardApi.createSubtask(parentId, requestBody);
        if (!result.ok) {
          return {
            ok: false,
            message: extractBoardApiError(
              result.data,
              'Не удалось сохранить подзадачу'
            )
          };
        }

        this.applyTaskCreated(result.data);

        return { ok: true, message: '' };
      } catch {
        return { ok: false, message: 'Не удалось сохранить подзадачу' };
      }
    },

    /** Записывает частичные правки последовательно и применяет подтверждённый серверный снимок. */
    async updateTask(taskId: number, payload: Partial<ITaskFormPayload>) {
      const previousUpdate = taskUpdateQueues.get(taskId);
      let releaseUpdate!: () => void;
      const currentUpdate = new Promise<void>(resolve => {
        releaseUpdate = resolve;
      });
      taskUpdateQueues.set(taskId, currentUpdate);
      await previousUpdate;
      try {
        const requestBody = buildTaskPayload(payload);
        const limitResult = ensureBoardPayloadWithinLimit(
          requestBody,
          'задачу'
        );
        if (!limitResult.ok) {
          return limitResult;
        }

        const result = await boardApi.updateTask(taskId, requestBody);
        if (!result.ok) {
          return {
            ok: false,
            message: extractBoardApiError(
              result.data,
              'Не удалось сохранить задачу'
            )
          };
        }

        this.applyTaskUpdated(result.data);

        return { ok: true, message: '', data: mapTask(result.data) };
      } catch {
        return { ok: false, message: 'Не удалось сохранить задачу' };
      } finally {
        releaseUpdate();
        if (taskUpdateQueues.get(taskId) === currentUpdate)
          taskUpdateQueues.delete(taskId);
      }
    },

    /** Изменяет родителя задачи и синхронизирует локальную иерархию без перезагрузки доски. */
    async changeTaskParent(
      taskId: number,
      parentTaskId: number | null
    ): Promise<IBoardActionResult<ITaskBoardTask>> {
      try {
        // Один update API обслуживает прикрепление, перепривязку и открепление.
        const result = await boardApi.updateTask(taskId, {
          parentTaskId
        });
        if (!result.ok) {
          return {
            ok: false,
            message: extractBoardApiError(
              result.data,
              parentTaskId === null
                ? 'Не удалось открепить подзадачу'
                : 'Не удалось изменить родительскую задачу'
            )
          };
        }

        // Сохраняем реактивную ссылку задачи, если она уже загружена на экран.
        const updatedTaskSnapshot = mapTask(result.data);
        const existingIndex = this.tasks.findIndex(task => task.id === taskId);
        let updatedTask = updatedTaskSnapshot;

        if (existingIndex >= 0) {
          // Общий обработчик одновременно обновит иерархию и счётчики страниц.
          updatedTask = this.applyTaskUpdated(result.data);
        } else {
          // Задача по прямой ссылке может отсутствовать в текущей странице колонки.
          this.tasks.push(updatedTask);
          if (!updatedTask.parentTaskId && updatedTask.columnId !== null) {
            // После открепления новая корневая карточка должна войти в счётчик.
            const page = this.ensureColumnPageState(updatedTask.columnId);
            page.total += 1;
            page.loaded += 1;
            this.syncSelectedBoardTasksCount();
          }
        }

        return {
          ok: true,
          message: '',
          data: cloneTask(updatedTask)
        };
      } catch {
        return {
          ok: false,
          message:
            parentTaskId === null
              ? 'Не удалось открепить подзадачу'
              : 'Не удалось изменить родительскую задачу'
        };
      }
    },

    /** Сохраняет прежний публичный сценарий открепления через единый метод смены родителя. */
    async detachSubtask(
      taskId: number
    ): Promise<IBoardActionResult<ITaskBoardTask>> {
      // Null однозначно обозначает превращение подзадачи в корневую карточку.
      return this.changeTaskParent(taskId, null);
    },

    async updateTaskField(taskId: number, field: string, value: unknown) {
      // Преобразование тегов/исполнителей и применение ответа общие с автосохранением формы.
      return this.updateTask(taskId, { [field]: value });
    },

    /** Немедленно показывает последний выбор и откатывает только его собственную неудачную запись. */
    async updateTaskFieldOptimistic(
      taskId: number,
      field: string,
      value: unknown
    ) {
      const task = this.tasks.find(item => item.id === taskId);
      if (!task) {
        return { ok: false, message: 'Задача не найдена' };
      }

      const pendingFields =
        pendingTaskFields.get(taskId) || new Map<string, IPendingTaskField>();
      const pending: IPendingTaskField = {
        value: Array.isArray(value) ? [...value] : value,
        confirmed: pendingFields.has(field)
          ? pendingFields.get(field)!.confirmed
          : (task as any)[field]
      };
      pendingFields.set(field, pending);
      pendingTaskFields.set(taskId, pendingFields);
      (task as any)[field] = pending.value;
      const result = await this.updateTaskField(taskId, field, value);
      if (pendingFields.get(field) === pending) {
        const currentTask = this.tasks.find(item => item.id === taskId);
        if (currentTask) (currentTask as any)[field] = pending.confirmed;
        pendingFields.delete(field);
        if (!pendingFields.size) pendingTaskFields.delete(taskId);
      }

      return result;
    },

    async deleteTask(taskId: number) {
      try {
        const result = await boardApi.deleteTask(taskId);
        if (!result.ok) {
          return { ok: false, message: 'Не удалось удалить задачу' };
        }

        // Удаляем карточку сразу; websocket-дубль будет безопасно проигнорирован.
        this.applyTaskDeleted({ id: taskId });

        return { ok: true, message: '' };
      } catch {
        return { ok: false, message: 'Не удалось удалить задачу' };
      }
    },

    async moveTask(taskId: number, columnId: number, order: number) {
      try {
        const result = await boardApi.moveTask(taskId, { columnId, order });
        if (!result.ok) {
          return {
            ok: false,
            message: extractBoardApiError(
              result.data,
              'Не удалось переместить задачу'
            )
          };
        }

        return { ok: true, message: '', data: result.data };
      } catch {
        return { ok: false, message: 'Не удалось переместить задачу' };
      }
    },

    /** Показывает перенос в полном порядке колонки, сохраняя пропуски скрытых задач. */
    async moveTaskOptimistic(taskId: number, columnId: number, order: number) {
      const previousTasks = cloneTasks(this.tasks);
      const task = this.tasks.find(item => item.id === taskId);

      if (!task) {
        return { ok: false, message: 'Задача не найдена' };
      }

      const previousColumnId = task.columnId;
      const previousOrder = task.order;
      const previousMemberships = new Map<number, boolean>();
      if (previousColumnId !== columnId) {
        for (const id of [previousColumnId, columnId]) {
          if (id === null) continue;
          const page = this.ensureColumnPageState(id);
          previousMemberships.set(id, page.taskIds.includes(taskId));
          page.taskIds = page.taskIds.filter(id => id !== taskId);
          if (
            id === columnId &&
            (!task.parentTaskId || this.taskFilters.includeSubtasks)
          )
            page.taskIds.push(taskId);
        }
      }

      /** Отмена отказавшего переноса возвращает членство карточки, сохраняя остальные страницы. */
      const restoreMove = (): void => {
        this.tasks = previousTasks;
        for (const [id, wasMember] of previousMemberships) {
          const page = this.ensureColumnPageState(id);
          page.taskIds = page.taskIds.filter(id => id !== taskId);
          if (wasMember) page.taskIds.push(taskId);
        }
      };

      // Подзадачи не участвуют в order верхнеуровневых карточек: для них
      // оптимистично меняем только колонку и оставляем серверный порядок задач.
      if (task.parentTaskId) {
        if (previousColumnId === columnId) {
          return { ok: true, message: '', data: cloneTask(task) };
        }

        task.columnId = columnId;
        const result = await this.moveTask(taskId, columnId, task.order);
        if (!result.ok) {
          restoreMove();
          return result;
        }

        if (result.data) {
          this.applyTaskUpdated(result.data);
        }
        this.taskMembershipRevision += 1;
        return result;
      }

      // Не перенумеровываем загруженную часть от нуля: order относится ко всей колонке.
      for (const item of this.tasks) {
        if (item.id === taskId || item.parentTaskId) continue;
        if (item.columnId === previousColumnId && item.order > previousOrder)
          item.order -= 1;
        if (item.columnId === columnId && item.order >= order) item.order += 1;
      }
      task.columnId = columnId;
      task.order = order;

      const result = await this.moveTask(taskId, columnId, order);
      if (!result.ok) {
        restoreMove();
      } else if (result.data) {
        // HTTP подтверждает и ограниченную сервером позицию «в конец», независимо от WebSocket.
        this.applyTaskUpdated(result.data);
      }
      // Сверка подтверждает порядок соседей и счётчики даже без realtime-эха переноса.
      this.taskMembershipRevision += 1;

      return result;
    },

    async relocateTask(
      taskId: number,
      columnId: number,
      targetBoardId: number
    ) {
      const hierarchyIds = getTaskHierarchyIds(this.tasks, taskId);
      const result = await this.moveTask(taskId, columnId, 0);
      if (!result.ok) return result;

      this.tasks = this.tasks.filter(task => !hierarchyIds.includes(task.id));
      if (this.selectedBoardId === targetBoardId && result.data) {
        this.tasks.push(...mapTaskList([result.data]));
      }
      this.syncSelectedBoardTasksCount();

      return result;
    },

    /** Убирает архивного сотрудника из выбора и из уже открытых карточек. */
    applyUserAvailabilityChanged(data: IBoardUserAvailabilityEvent): void {
      if (!data.ban) return;
      const userId = String(data.id);
      this.usersOptions = this.usersOptions.filter(user => user.key !== userId);
      this.tasks.forEach(task => {
        task.assigneeIds = task.assigneeIds.filter(id => id !== userId);
      });
    },

    /** Применяет realtime-событие создания задачи без дублей и потери порядка. */
    applyTaskCreated(task: any) {
      // Активная карточка не попадает в архивную выдачу по realtime-событию восстановления.
      if (this.taskFilters.archive === 'archived') return;
      this.taskSnapshotRevision += 1;
      this.taskMembershipRevision += 1;
      const mapped = mapTask(task);
      if (this.tasks.some(item => item.id === mapped.id)) {
        return;
      }

      if (!mapped.parentTaskId && mapped.columnId !== null) {
        // Событие содержит только новую задачу, поэтому синхронизируем order
        // уже загруженных задач так же, как это делает серверная транзакция.
        this.tasks.forEach(item => {
          if (
            item.columnId === mapped.columnId &&
            !item.parentTaskId &&
            item.order >= mapped.order
          ) {
            item.order += 1;
          }
        });
      }

      this.tasks.push(mapped);
      if (
        (!mapped.parentTaskId || this.taskFilters.includeSubtasks) &&
        mapped.columnId !== null
      ) {
        // Счётчик отражает все серверные карточки, а не только загруженную часть.
        const page = this.ensureColumnPageState(mapped.columnId);
        page.taskIds = [...new Set([...page.taskIds, mapped.id])];
        page.total += 1;
        page.loaded += 1;
      }
      this.syncSelectedBoardTasksCount();
    },

    applyTaskUpdated(task: any): ITaskBoardTask {
      this.taskSnapshotRevision += 1;
      const mapped = mapTask(task);
      const previous = this.tasks.find(item => item.id === mapped.id);
      const filters = this.taskFilters;
      // Без отбора изменение текста/исполнителя не требует повторного чтения всех колонок.
      // При активных фильтрах сверяем и невидимые строки, способные войти в выдачу.
      if (
        !previous ||
        previous.columnId !== mapped.columnId ||
        previous.parentTaskId !== mapped.parentTaskId ||
        filters.search ||
        filters.assigneeIds.length ||
        filters.creatorIds.length ||
        filters.priorities.length ||
        filters.tagIds.length ||
        filters.startDateFrom ||
        filters.startDateTo ||
        filters.dueDateFrom ||
        filters.dueDateTo
      )
        this.taskMembershipRevision += 1;
      // Полный снимок родителя обновляет детей, даже если их собственная колонка не загружена.
      for (const child of mapTaskList(task.subtasks || [])) {
        const existingChild = this.tasks.find(item => item.id === child.id);
        if (existingChild) mergeTaskSnapshot(existingChild, child);
        else this.tasks.push(child);
      }
      const index = this.tasks.findIndex(item => item.id === mapped.id);
      if (index >= 0) {
        const currentTask = this.tasks[index];
        const previousColumnId = currentTask.columnId;
        const wasRootTask = !currentTask.parentTaskId;

        // Ссылка остаётся прежней, поэтому открытая карточка и модалка обновляются вместе.
        mergeTaskSnapshot(currentTask, mapped);

        const isRootTask = !currentTask.parentTaskId;
        if (wasRootTask !== isRootTask) {
          // Корневая карточка и подзадача по-разному участвуют в итогах пагинации.
          const counterColumnId = isRootTask
            ? currentTask.columnId
            : previousColumnId;
          if (counterColumnId !== null) {
            const page = this.ensureColumnPageState(counterColumnId);
            const delta = isRootTask ? 1 : -1;
            page.total = Math.max(0, page.total + delta);
            page.loaded = Math.max(0, page.loaded + delta);
          }
        }

        this.syncSelectedBoardTasksCount();
        return currentTask;
      }

      // Кэш и видимость независимы: новая сущность не расширяет страницу до сверки её фильтров.
      if (this.columns.some(column => column.id === mapped.columnId))
        this.tasks.push(mapped);
      return mapped;
    },

    applyTaskDeleted(data: { id: number }) {
      this.taskSnapshotRevision += 1;
      this.taskMembershipRevision += 1;
      const removedIds = new Set(getTaskHierarchyIds(this.tasks, data.id));
      const deletedTask = this.tasks.find(task => task.id === data.id);
      this.tasks = this.tasks.filter(task => !removedIds.has(task.id));
      (Object.values(this.columnPageStates) as IColumnTaskPageState[]).forEach(
        page => {
          page.taskIds = page.taskIds.filter(id => !removedIds.has(id));
        }
      );
      if (deletedTask && !deletedTask.parentTaskId && deletedTask.columnId) {
        // Уменьшаем серверный итог только когда тип и колонка удалённой задачи известны.
        const page = this.ensureColumnPageState(deletedTask.columnId);
        page.total = Math.max(0, page.total - 1);
        page.loaded = Math.max(0, page.loaded - 1);
      }
      this.syncSelectedBoardTasksCount();
    },

    /** Синхронизирует только фактически перемещённые карточки из realtime-события. */
    applyTaskMoved(data: ITaskMovedEvent) {
      this.taskSnapshotRevision += 1;
      this.taskMembershipRevision += 1;
      const task = this.tasks.find(item => item.id === data.taskId);
      if (task) {
        const isRootTask = !task.parentTaskId;
        task.order = data.order;

        // Новый сервер сообщает точный состав перемещения; старый сервер требует прежнего резервного каскада.
        const movedTaskIds = new Set(
          data.taskIds?.length
            ? data.taskIds
            : getTaskHierarchyIds(this.tasks, task.id)
        );
        movedTaskIds.add(task.id);

        this.tasks.forEach(item => {
          if (movedTaskIds.has(item.id)) {
            item.columnId = data.toColumnId;
            const fromPage = this.ensureColumnPageState(data.fromColumnId);
            fromPage.taskIds = fromPage.taskIds.filter(id => id !== item.id);
            if (!item.parentTaskId || this.taskFilters.includeSubtasks) {
              const toPage = this.ensureColumnPageState(data.toColumnId);
              toPage.taskIds = [...new Set([...toPage.taskIds, item.id])];
            }
          }
        });

        if (isRootTask && data.fromColumnId !== data.toColumnId) {
          // Перемещение меняет итоги обеих колонок, даже если их хвосты ещё не загружены.
          const fromPage = this.ensureColumnPageState(data.fromColumnId);
          const toPage = this.ensureColumnPageState(data.toColumnId);
          fromPage.total = Math.max(0, fromPage.total - 1);
          fromPage.loaded = Math.max(0, fromPage.loaded - 1);
          toPage.total += 1;
          toPage.loaded += 1;
          this.syncSelectedBoardTasksCount();
        }
      }
    },

    applyTaskRelocated(data: ITaskRelocatedEvent) {
      this.taskSnapshotRevision += 1;
      this.taskMembershipRevision += 1;
      (Object.values(this.columnPageStates) as IColumnTaskPageState[]).forEach(
        page => {
          page.taskIds = page.taskIds.filter(id => !data.taskIds.includes(id));
        }
      );
      const relocatedRoot = this.tasks.find(
        task => data.taskIds.includes(task.id) && !task.parentTaskId
      );
      this.tasks = this.tasks.filter(task => !data.taskIds.includes(task.id));

      if (
        relocatedRoot?.columnId !== null &&
        relocatedRoot?.columnId !== undefined
      ) {
        // Уход корневой карточки с текущей доски уменьшает итог исходной колонки.
        const sourcePage = this.ensureColumnPageState(relocatedRoot.columnId);
        sourcePage.total = Math.max(0, sourcePage.total - 1);
        sourcePage.loaded = Math.max(0, sourcePage.loaded - 1);
      }

      if (this.selectedBoardId === data.toBoardId && data.task) {
        const relocatedTasks = mapTaskList([data.task]);
        this.tasks.push(...relocatedTasks);
        relocatedTasks.forEach(task => {
          if (
            task.columnId !== null &&
            (!task.parentTaskId || this.taskFilters.includeSubtasks)
          ) {
            const page = this.ensureColumnPageState(task.columnId);
            page.taskIds = [...new Set([...page.taskIds, task.id])];
          }
        });
        const targetRoot = relocatedTasks.find(task => !task.parentTaskId);
        if (
          targetRoot?.columnId !== null &&
          targetRoot?.columnId !== undefined
        ) {
          // Приход карточки на выбранную доску увеличивает итог целевой колонки.
          const targetPage = this.ensureColumnPageState(targetRoot.columnId);
          targetPage.total += 1;
          targetPage.loaded += 1;
        }
      }

      this.syncSelectedBoardTasksCount();
    },

    applyColumnCreated(column: any) {
      if (!this.columns.find(item => item.id === column.id)) {
        this.columns.push(mapColumn(column, this.columns.length));
        this.columnCatalogRevision += 1;
        this.ensureColumnPageState(column.id);
        this.persistColumnOrder(column.boardId);
      }
    },

    applyColumnUpdated(column: IColumnUpdatePayload & { id: number }): void {
      const existing = this.columns.find(item => item.id === column.id);
      if (existing) {
        const title = column.title ?? existing.title;
        const status =
          column.status === undefined
            ? existing.status
            : normalizeColumnStatus(column.status);

        // Повтор собственного события из сокета не меняет каталог второй раз.
        if (title !== existing.title || status !== existing.status) {
          existing.title = title;
          existing.status = status;
          this.columnCatalogRevision += 1;
        }
        if (column.color !== undefined) existing.color = column.color || '';
        if (column.movePermission !== undefined) {
          existing.movePermission = normalizeColumnMovePermission(
            column.movePermission
          );
        }
      }
    },

    applyColumnDeleted(data: { id: number }) {
      if (this.columns.some(column => column.id === data.id))
        this.columnCatalogRevision += 1;
      this.columns = this.columns.filter(column => column.id !== data.id);
      this.tasks = this.tasks.filter(task => task.columnId !== data.id);
      delete this.columnPageStates[data.id];
      this.syncSelectedBoardTasksCount();
      this.persistColumnOrder();
    },

    applyColumnReordered(data: { ids: number[] }) {
      this.columns = orderColumnsByIds(this.columns, data.ids).map(
        (column, index) => ({
          ...column,
          order: index
        })
      );
      this.persistColumnOrder();
    }
  }
});

// Обновляем уже открытую доску вместе с её действиями и новыми полями состояния.
if (import.meta.hot) {
  import.meta.hot.accept(acceptHMRUpdate(useTaskBoardStore, import.meta.hot));
}
