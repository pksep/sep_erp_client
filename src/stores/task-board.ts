import { defineStore } from 'pinia';
import useBoardApi, {
  ensureBoardPayloadWithinLimit,
  extractBoardApiError,
  IBoardActionResult
} from '@/api/board';
import { IBoardTagItem, IBoardUserOption } from '@/stores/task-board-projects';
import type { ITaskRelocatedEvent } from '@/views/TaskBoard/interface/task-location';

export interface ITaskBoardBoard {
  id: number;
  title: string;
  createdAt: string;
  tasksCount: number;
  startDate: Date | null;
  endDate: Date | null;
}

export interface ITaskBoardColumn {
  id: number;
  title: string;
  color: string;
  boardId: number;
  order: number;
}

export interface ITaskBoardTask {
  id: number;
  taskNumber: number;
  title: string;
  description: string;
  assigneeIds: string[];
  priority: string;
  tags: string[];
  dueDate: Date | null;
  approvalStatus: string;
  columnId: number | null;
  order: number;
  parentTaskId: number | null;
}

export interface ITaskFormPayload {
  title: string;
  description?: string;
  priority?: string;
  approvalStatus?: string;
  dueDate?: Date | null;
  assigneeIds?: string[];
  tags?: string[];
}

const boardApi = useBoardApi();
const COLUMN_ORDER_STORAGE_PREFIX = 'task-board-column-order:';

function mapBoard(board: any): ITaskBoardBoard {
  return {
    id: board.id,
    title: board.title,
    createdAt: board.createdAt,
    tasksCount: Number(board.tasksCount) || 0,
    startDate: board.startDate ? new Date(board.startDate) : null,
    endDate: board.endDate ? new Date(board.endDate) : null
  };
}

function getTopLevelTasksCount(tasks: ITaskBoardTask[]): number {
  return tasks.filter(task => !task.parentTaskId).length;
}

function toColumnOrder(value: unknown, fallback: number): number {
  const normalized = Number(value);
  return Number.isFinite(normalized) ? normalized : fallback;
}

function mapColumn(column: any, fallbackOrder = 0): ITaskBoardColumn {
  return {
    id: column.id,
    title: column.title,
    color: column.color || '',
    boardId: column.boardId,
    order: toColumnOrder(column.order ?? column.position, fallbackOrder)
  };
}

function mapTask(task: any): ITaskBoardTask {
  return {
    id: task.id,
    taskNumber: task.taskNumber,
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
    approvalStatus: task.approvalStatus || '',
    columnId: task.columnId,
    order: task.order,
    parentTaskId: task.parentTaskId || null
  };
}

function cloneTask(task: ITaskBoardTask): ITaskBoardTask {
  return {
    ...task,
    assigneeIds: [...task.assigneeIds],
    tags: [...task.tags],
    dueDate: task.dueDate ? new Date(task.dueDate) : null
  };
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

function buildTaskPayload(payload: ITaskFormPayload) {
  return {
    title: payload.title,
    // Не добавляем отсутствующие поля обратно: update API использует PATCH-семантику.
    ...(payload.description !== undefined
      ? { description: payload.description }
      : {}),
    ...(payload.priority !== undefined ? { priority: payload.priority } : {}),
    ...(payload.approvalStatus !== undefined
      ? { approvalStatus: payload.approvalStatus }
      : {}),
    ...(payload.dueDate !== undefined ? { dueDate: payload.dueDate } : {}),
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
    columns: [] as ITaskBoardColumn[],
    tasks: [] as ITaskBoardTask[],
    projectPrefix: '',
    projectTags: [] as IBoardTagItem[],
    usersOptions: [] as IBoardUserOption[],
    boardLoadRequestId: 0
  }),
  getters: {
    getColumnTasks: state => (columnId: number) =>
      state.tasks
        .filter(task => task.columnId === columnId && !task.parentTaskId)
        .sort((a, b) => a.order - b.order),
    boardColumns: state =>
      state.columns.filter(column => column.boardId === state.selectedBoardId)
  },
  actions: {
    resetProjectState() {
      // Инвалидируем незавершённую загрузку предыдущей доски.
      this.boardLoadRequestId += 1;
      this.selectedBoardId = null;
      this.boards = [];
      this.columns = [];
      this.tasks = [];
      this.projectPrefix = '';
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
      if (selectedBoard) {
        selectedBoard.tasksCount = getTopLevelTasksCount(this.tasks);
      }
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

      try {
        const { ok, data } = await boardApi.fetchProjectInfo(projectId);
        if (!ok) {
          return {
            ok: false,
            message: 'Произошла ошибка при получении информации о проекте'
          };
        }

        this.projectPrefix = data?.prefix || '';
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
      try {
        const { ok, data } = await boardApi.fetchProjectTags(projectId);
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
      try {
        const { ok, data } = await boardApi.fetchUsers();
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

    async loadBoards(
      projectId: number
    ): Promise<IBoardActionResult<ITaskBoardBoard[]>> {
      this.currentProjectId = projectId;

      try {
        const { ok, data } = await boardApi.fetchProjectBoards(projectId);
        if (!ok || !Array.isArray(data)) {
          return { ok: false, message: 'Произошла ошибка при получении досок' };
        }

        this.boards = data.map(mapBoard);

        if (
          this.selectedBoardId &&
          !this.boards.some(board => board.id === this.selectedBoardId)
        ) {
          this.selectedBoardId = null;
        }

        if (this.boards.length && !this.selectedBoardId) {
          return await this.selectBoard(this.boards[0].id);
        }

        if (!this.boards.length) {
          this.columns = [];
          this.tasks = [];
        }

        return { ok: true, message: '', data: this.boards };
      } catch {
        return { ok: false, message: 'Произошла ошибка при получении досок' };
      }
    },

    async selectBoard(
      boardId: number
    ): Promise<IBoardActionResult<ITaskBoardTask[]>> {
      this.selectedBoardId = boardId;
      return await this.loadBoardData(boardId);
    },

    async loadBoardData(
      boardId: number
    ): Promise<IBoardActionResult<ITaskBoardTask[]>> {
      const requestId = ++this.boardLoadRequestId;

      try {
        const [boardResult, tasksResult] = await Promise.all([
          boardApi.fetchBoard(boardId),
          boardApi.fetchBoardTasks(boardId)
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

        if (!tasksResult.ok) {
          return {
            ok: false,
            message: 'Произошла ошибка при получении задач'
          };
        }

        this.columns = normalizeColumns(
          boardResult.data?.columns || [],
          boardId
        );
        this.tasks = Array.isArray(tasksResult.data)
          ? mapTaskList(tasksResult.data)
          : [];
        this.syncSelectedBoardTasksCount();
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

    async createBoard(payload: {
      name: string;
      startDate: Date | null;
      endDate: Date | null;
    }): Promise<IBoardActionResult> {
      if (!this.currentProjectId) {
        return { ok: false, message: 'Проект не выбран' };
      }

      try {
        const result = await boardApi.createBoard(this.currentProjectId, {
          title: payload.name,
          startDate: payload.startDate,
          endDate: payload.endDate
        });

        if (!result.ok) {
          return { ok: false, message: 'Не удалось создать доску' };
        }

        return await this.loadBoards(this.currentProjectId);
      } catch {
        return { ok: false, message: 'Не удалось создать доску' };
      }
    },

    async updateBoard(
      boardId: number,
      payload: { name: string; startDate: Date | null; endDate: Date | null }
    ): Promise<IBoardActionResult> {
      if (!this.currentProjectId) {
        return { ok: false, message: 'Проект не выбран' };
      }

      try {
        const result = await boardApi.updateBoard(boardId, {
          title: payload.name,
          startDate: payload.startDate,
          endDate: payload.endDate
        });

        if (!result.ok) {
          return { ok: false, message: 'Не удалось обновить доску' };
        }

        return await this.loadBoards(this.currentProjectId);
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

        return await this.loadBoards(this.currentProjectId);
      } catch {
        return { ok: false, message: 'Не удалось удалить доску' };
      }
    },

    async reorderBoards(
      dragIndex: number,
      dropIndex: number
    ): Promise<IBoardActionResult> {
      if (!this.currentProjectId || dragIndex === dropIndex) {
        return { ok: true, message: '' };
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

        return await this.loadBoardData(this.selectedBoardId);
      } catch {
        return { ok: false, message: 'Не удалось создать колонку' };
      }
    },

    async updateColumn(
      columnId: number,
      payload: { title?: string; color?: string }
    ): Promise<IBoardActionResult> {
      try {
        const column = this.columns.find(item => item.id === columnId);
        const requestPayload = {
          title: payload.title ?? column?.title ?? '',
          color: payload.color ?? column?.color ?? ''
        };
        const result = await boardApi.updateColumn(columnId, requestPayload);
        if (!result.ok) {
          return {
            ok: false,
            message:
              payload.color !== undefined
                ? 'Не удалось обновить цвет колонки'
                : 'Не удалось обновить название колонки'
          };
        }

        if (column) {
          if (payload.title !== undefined) column.title = payload.title;
          if (payload.color !== undefined) column.color = payload.color;
        }

        return { ok: true, message: '' };
      } catch {
        return {
          ok: false,
          message:
            payload.color !== undefined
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

        this.columns = this.columns.filter(column => column.id !== columnId);
        this.tasks = this.tasks.filter(task => task.columnId !== columnId);
        this.syncSelectedBoardTasksCount();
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

    async updateTask(taskId: number, payload: ITaskFormPayload) {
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

        return { ok: true, message: '' };
      } catch {
        return { ok: false, message: 'Не удалось сохранить задачу' };
      }
    },

    async detachSubtask(
      taskId: number
    ): Promise<IBoardActionResult<ITaskBoardTask>> {
      try {
        const result = await boardApi.updateTask(taskId, {
          parentTaskId: null
        });
        if (!result.ok) {
          return {
            ok: false,
            message: extractBoardApiError(
              result.data,
              'Не удалось открепить подзадачу'
            )
          };
        }

        if (this.selectedBoardId) {
          await this.loadBoardData(this.selectedBoardId);
        }

        const updatedTask = this.tasks.find(task => task.id === taskId);
        if (!updatedTask) {
          return {
            ok: false,
            message: 'Откреплённая задача не найдена после обновления'
          };
        }

        return {
          ok: true,
          message: '',
          data: cloneTask(updatedTask)
        };
      } catch {
        return { ok: false, message: 'Не удалось открепить подзадачу' };
      }
    },

    async updateTaskField(taskId: number, field: string, value: unknown) {
      try {
        const payload =
          field === 'tags'
            ? { tagIds: ((value as string[]) || []).map(Number) }
            : field === 'assigneeIds'
              ? { assigneeIds: ((value as string[]) || []).map(Number) }
              : { [field]: value };

        const result = await boardApi.updateTask(taskId, payload);
        if (!result.ok) {
          return { ok: false, message: 'Не удалось обновить поле' };
        }

        return { ok: true, message: '' };
      } catch {
        return { ok: false, message: 'Не удалось обновить поле' };
      }
    },

    async updateTaskFieldOptimistic(
      taskId: number,
      field: string,
      value: unknown
    ) {
      const task = this.tasks.find(item => item.id === taskId);
      if (!task) {
        return { ok: false, message: 'Задача не найдена' };
      }

      const previousValue = Array.isArray((task as any)[field])
        ? [...(task as any)[field]]
        : (task as any)[field];

      (task as any)[field] = value;

      const result = await this.updateTaskField(taskId, field, value);
      if (!result.ok) {
        (task as any)[field] = previousValue;
      }

      return result;
    },

    async deleteTask(taskId: number) {
      try {
        const result = await boardApi.deleteTask(taskId);
        if (!result.ok) {
          return { ok: false, message: 'Не удалось удалить задачу' };
        }

        if (this.selectedBoardId) {
          await this.loadBoardData(this.selectedBoardId);
        }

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

    async moveTaskOptimistic(taskId: number, columnId: number, order: number) {
      const previousTasks = cloneTasks(this.tasks);
      const task = this.tasks.find(item => item.id === taskId);

      if (!task) {
        return { ok: false, message: 'Задача не найдена' };
      }

      const previousColumnId = task.columnId;

      // Подзадачи не участвуют в order верхнеуровневых карточек: для них
      // оптимистично меняем только колонку и оставляем серверный порядок задач.
      if (task.parentTaskId) {
        if (previousColumnId === columnId) {
          return { ok: true, message: '', data: cloneTask(task) };
        }

        task.columnId = columnId;
        const result = await this.moveTask(taskId, columnId, task.order);
        if (!result.ok) {
          this.tasks = previousTasks;
          return result;
        }

        if (result.data) {
          this.applyTaskUpdated(result.data);
        }
        return result;
      }

      task.columnId = columnId;

      const targetTasks = this.tasks
        .filter(
          item =>
            item.columnId === columnId &&
            !item.parentTaskId &&
            item.id !== taskId
        )
        .sort((a, b) => a.order - b.order);

      targetTasks.splice(order, 0, task);
      targetTasks.forEach((item, index) => {
        item.order = index;
      });

      if (previousColumnId !== null && previousColumnId !== columnId) {
        this.tasks
          .filter(
            item => item.columnId === previousColumnId && !item.parentTaskId
          )
          .sort((a, b) => a.order - b.order)
          .forEach((item, index) => {
            item.order = index;
          });
      }

      const result = await this.moveTask(taskId, columnId, order);
      if (!result.ok) {
        this.tasks = previousTasks;
      }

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

    /** Применяет realtime-событие создания задачи без дублей и потери порядка. */
    applyTaskCreated(task: any) {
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
      this.syncSelectedBoardTasksCount();
    },

    applyTaskUpdated(task: any) {
      const mapped = mapTask(task);
      const index = this.tasks.findIndex(item => item.id === mapped.id);
      if (index >= 0) {
        this.tasks.splice(index, 1, mapped);
        this.syncSelectedBoardTasksCount();
      }
    },

    applyTaskDeleted(data: { id: number }) {
      this.tasks = this.tasks.filter(task => task.id !== data.id);
      this.syncSelectedBoardTasksCount();
    },

    applyTaskMoved(data: {
      taskId: number;
      fromColumnId: number;
      toColumnId: number;
      order: number;
    }) {
      const task = this.tasks.find(item => item.id === data.taskId);
      if (task) {
        task.columnId = data.toColumnId;
        task.order = data.order;

        const hierarchyIds = getTaskHierarchyIds(this.tasks, task.id);
        this.tasks.forEach(item => {
          if (hierarchyIds.includes(item.id)) {
            item.columnId = data.toColumnId;
          }
        });
      }
    },

    applyTaskRelocated(data: ITaskRelocatedEvent) {
      this.tasks = this.tasks.filter(task => !data.taskIds.includes(task.id));

      if (this.selectedBoardId === data.toBoardId && data.task) {
        this.tasks.push(...mapTaskList([data.task]));
      }

      this.syncSelectedBoardTasksCount();
    },

    applyColumnCreated(column: any) {
      if (!this.columns.find(item => item.id === column.id)) {
        this.columns.push(mapColumn(column, this.columns.length));
        this.persistColumnOrder(column.boardId);
      }
    },

    applyColumnUpdated(column: any) {
      const existing = this.columns.find(item => item.id === column.id);
      if (existing) {
        existing.title = column.title;
        existing.color = column.color || '';
      }
    },

    applyColumnDeleted(data: { id: number }) {
      this.columns = this.columns.filter(column => column.id !== data.id);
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
