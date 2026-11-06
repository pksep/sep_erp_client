import type { tablesEnumConfig } from '@pksep/zod-shared';

/** Только поля общего списка Board, используемые строками ПЗ по исполнителю. */
export interface IExecutorBoardTask {
  id: number;
  projectId?: number;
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
  }[];
  offset: number;
  hasMore: boolean;
}

export interface IExecutorBoardTaskRow {
  id: number;
  taskLocation?: string;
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

export interface IExecutorBoardTasksState {
  tasks: IExecutorBoardTask[];
  loading: boolean;
  failed: boolean;
}

export interface IExecutorBoardTasksModel {
  state: IExecutorBoardTasksState;
  reload: (erpUserId: number) => Promise<void>;
}
