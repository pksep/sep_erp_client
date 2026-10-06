import type { IBoardProjectItem } from '@/stores/task-board-projects';
import type { ITaskBoardTask } from '@/stores/task-board';
import type { TColumnStatus } from './column-status';

export interface IProjectsGanttProps {
  projects: IBoardProjectItem[];
}

export interface IGanttTaskContext {
  projectId: number;
  taskId: number;
}

export interface IGanttColumnSummary {
  id: number;
  status?: TColumnStatus | null;
  order: number;
}

export interface IGanttBoardSummary {
  id: number;
  tasksCount: number;
}

export interface IGanttTask {
  task: ITaskBoardTask;
  boardId: number;
  columnStatus: TColumnStatus | null;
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
