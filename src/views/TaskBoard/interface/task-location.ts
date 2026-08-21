export interface ITaskLocation {
  projectId: number;
  boardId: number;
  columnId: number;
}

export interface ITaskLocationOption {
  key: string;
  value: string;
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
