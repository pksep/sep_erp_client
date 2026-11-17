import type { IBoardProjectItem } from '@/stores/interface/task-board-projects';
import type { ITaskBoardTask } from '@/stores/interface/task-board';
import type { TColumnStatus } from './column-status';
import type { Ref } from 'vue';

export interface IProjectsGanttProps {
  projects: IBoardProjectItem[];
}

export interface IGanttTaskContext {
  projectId: number;
  taskId: number;
}

/** Облегчённый серверный снимок не содержит HTML, вложений и графа подзадач. */
export interface IGanttTaskSummary {
  id: number;
  taskNumber: number;
  title: string;
  priority: string;
  startDate: string;
  dueDate: string | null;
  columnId: number;
  boardId: number;
  columnStatus: TColumnStatus | null;
  columnColor: string | null;
  createdById: number;
  order: number;
  updatedAt: string;
  assignees: { userId: number }[];
}

export interface IGanttProjectSnapshot {
  items: IGanttTaskSummary[];
  total: number;
}

export interface IGanttProjectQuery {
  assigneeIds: string[];
  summaryOnly: boolean;
}

export interface IGanttDataSource {
  projects: () => IBoardProjectItem[];
  assigneeIds: () => string[];
  sessionRevision: () => number;
  onReset: () => void;
  fetchProject: (
    projectId: number,
    query: IGanttProjectQuery
  ) => Promise<{ ok: boolean; data?: IGanttProjectSnapshot }>;
}

export interface IGanttData {
  projectStates: Record<number, IGanttProjectState>;
  expanded: Ref<Set<number>>;
  loadProject: (
    projectId: number,
    withTasks?: boolean,
    refresh?: boolean
  ) => Promise<void>;
}

export interface IGanttTask {
  task: ITaskBoardTask;
  boardId: number;
  columnStatus: TColumnStatus | null;
  columnColor: string | null;
}

export interface IGanttProjectState {
  tasks: IGanttTask[];
  count: number | null;
  loading: boolean;
  loaded: boolean;
  error: boolean;
}

export type TGanttRow =
  | { kind: 'project'; key: string; project: IBoardProjectItem }
  | { kind: 'task'; key: string; project: IBoardProjectItem; entry: IGanttTask }
  | { kind: 'status'; key: string; project: IBoardProjectItem };

export interface IGanttRange {
  start: number;
  end: number;
}

export interface IGanttDay {
  ordinal: number;
  number: number;
  monthStart: boolean;
  today: boolean;
}

export interface IGanttMonth {
  key: number;
  label: string;
  width: number;
}

export interface IGanttBar {
  left: number;
  width: number;
  label: string;
  hint: string;
}

export interface IGanttWindow {
  start: number;
  end: number;
}

export interface IGanttVisibleRow {
  row: TGanttRow;
  index: number;
  bar: IGanttBar | null;
}
