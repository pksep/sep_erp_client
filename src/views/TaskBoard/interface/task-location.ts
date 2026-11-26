export interface ITaskLocation {
  projectId: number;
  boardId: number;
  columnId: number;
}

export interface ITaskLocationOption {
  key: string;
  value: string;
  disabled?: boolean;
}

/** Данные проекта из Board API для выбора расположения с учётом участия. */
export interface ITaskLocationProject {
  id: number;
  title: string;
  members?: { userId: number | string }[];
  taskPermissions?: IProjectTaskPermissions | null;
}

export interface ITaskLocationPickerProps {
  projectOptions: ITaskLocationOption[];
  boardOptions: ITaskLocationOption[];
  columnOptions: ITaskLocationOption[];
  disabled?: boolean;
  projectDisabled?: boolean;
  boardDisabled?: boolean;
  columnDisabled?: boolean;
  isProjectsLoading?: boolean;
  isBoardsLoading?: boolean;
  isColumnsLoading?: boolean;
  dataTestid?: string;
}

/** Событие перемещения карточек между колонками одной доски. */
export interface ITaskMovedEvent {
  taskId: number;
  /** Точный состав перемещения; отсутствует в событиях старой версии сервера. */
  taskIds?: number[];
  fromColumnId: number;
  toColumnId: number;
  order: number;
}

export interface ITaskRelocatedEvent {
  task: unknown;
  taskIds: number[];
  fromProjectId: number;
  toProjectId: number;
  fromBoardId: number;
  toBoardId: number;
  fromColumnId: number;
  toColumnId: number;
  order: number;
}
import type { IProjectTaskPermissions } from './project-task-permissions';
