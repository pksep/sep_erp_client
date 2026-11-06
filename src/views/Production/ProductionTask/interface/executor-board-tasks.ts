import type { tablesEnumConfig } from '@pksep/zod-shared';
import type { ITaskEntity } from '@/views/TaskBoard/interface/task-entity';

/** Только поля общего списка Board, используемые строками ПЗ по исполнителю. */
export interface IExecutorBoardTask {
  id: number;
  projectId?: number;
  attributesOwnerOnly?: boolean;
  createdById?: number;
  controllerIds?: number[];
  responsibleIds?: number[];
  columnStatus?: string | null;
  deletedAt?: string | null;
  timeNormMinutes?: number | null;
  linkedEntity?: ITaskEntity | null;
  linkedEntityImage?: string;
  title: string;
  description?: string | null;
  startDate?: string | null;
  dueDate?: string | null;
  assignees: {
    userId: number;
    user?: { login?: string; initial?: string } | null;
  }[];
}

export interface IExecutorBoardTaskPage {
  items: {
    task: IExecutorBoardTask;
    projectId: number;
    projectPrefix: string;
    attributesOwnerOnly?: boolean;
    columnStatus?: string | null;
  }[];
  offset: number;
  hasMore: boolean;
}

export interface IExecutorBoardTaskRow {
  id: number;
  projectId?: number;
  image?: string;
  timeNormMinutes: number;
  startTimeValue?: string | null;
  canEditStartDate?: boolean;
  cells: Partial<Record<tablesEnumConfig, string>>;
}

export interface IExecutorBoardTaskRowsProps {
  columns: tablesEnumConfig[];
  rows: IExecutorBoardTaskRow[];
  selectedColumns: Set<tablesEnumConfig>;
  offset: number;
  executorId: number;
  executorName: string;
}

export interface IExecutorBoardTaskRowsEmit {
  (e: 'openTask', row: IExecutorBoardTaskRow): void;
  (e: 'editStartTime', row: IExecutorBoardTaskRow): void;
}

export interface IExecutorBoardTasksState {
  tasks: IExecutorBoardTask[];
  loading: boolean;
  /** Первый запрос текущего исполнителя завершён, включая пустой результат или ошибку. */
  initialized: boolean;
  failed: boolean;
}

export interface IExecutorBoardTasksModel {
  state: IExecutorBoardTasksState;
  reload: (erpUserId: number) => Promise<void>;
}
