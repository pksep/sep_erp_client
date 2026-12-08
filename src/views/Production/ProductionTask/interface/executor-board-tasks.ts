import type { tablesEnumConfig } from '@pksep/zod-shared';
import type { ITaskEntity } from '@/views/TaskBoard/interface/task-entity';
import type { IProjectTaskPermissions } from '@/views/TaskBoard/interface/project-task-permissions';
import type {
  ITaskAttributeDefinition,
  TTaskAttributeValues
} from '@/views/TaskBoard/interface/task-attribute';
import type { ITaskParentOption } from '@/views/TaskBoard/interface/task-modal';
import type { IOperationDateAlert } from '@/utils/date/interface/operation-date-alert';

/** Только подписи и выбранные участники карточки, разрешённой в планировании. */
export interface IExecutorTaskDisplayContext {
  projectTitle: string;
  boardId: number;
  boardTitle: string;
  columnTitle: string;
  taskAttributeDefinitions: ITaskAttributeDefinition[];
  users: { id: number; login: string; initial: string; image: string | null }[];
  parentTask?: ITaskParentOption;
}

/** Только поля общего списка Board, используемые строками ПЗ по исполнителю. */
export interface IExecutorBoardTask {
  isProductionInProgress?: boolean;
  isAutomaticStartTime?: boolean;
  isManualStartTime?: boolean;
  id: number;
  projectId?: number;
  projectPrefix?: string;
  displayContext?: IExecutorTaskDisplayContext;
  taskNumber?: number;
  columnId?: number;
  parentTaskId?: number | null;
  priority?: string;
  approvalStatus?: string;
  customAttributeValues?: TTaskAttributeValues;
  tags?: {
    projectTagId: number;
    projectTag: { id: number; label: string; color: string };
  }[];
  attributesOwnerOnly?: boolean;
  taskPermissions?: IProjectTaskPermissions | null;
  /** Видимость в планировании не даёт доступа к полной карточке чужого проекта. */
  canReadTask?: boolean;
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
    isProductionInProgress?: boolean;
    task: IExecutorBoardTask;
    projectId: number;
    projectPrefix: string;
    displayContext?: IExecutorTaskDisplayContext;
    attributesOwnerOnly?: boolean;
    taskPermissions?: IProjectTaskPermissions | null;
    canReadTask?: boolean;
    columnStatus?: string | null;
  }[];
  offset: number;
  hasMore: boolean;
}

/** Rows sharing a catalog read, with the same last linked-entity snapshot. */
export interface IExecutorBoardTaskEntityGroup {
  entity: ITaskEntity;
  tasks: IExecutorBoardTask[];
}

export interface IExecutorBoardTaskRow {
  isAutomaticStartTime?: boolean;
  isManualStartTime?: boolean;
  id: number;
  projectId?: number;
  image?: string;
  timeNormMinutes: number;
  startTimeValue?: string | null;
  endTimeValue?: Date | null;
  startTimeAlert?: IOperationDateAlert;
  calculatedTimeAlert?: IOperationDateAlert;
  canEditStartDate?: boolean;
  canReadTask?: boolean;
  cells: Partial<Record<tablesEnumConfig, string>>;
}

export interface IExecutorBoardTaskRowsProps {
  /** Очередь ожидает результат сохранения порядка или изменения начала работ. */
  queueBusy?: boolean;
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

/** Снимок из защищённого списка планирования; компонент не получает действий записи. */
export interface IExecutorBoardTaskPreviewProps {
  task: IExecutorBoardTask;
}

export interface IExecutorBoardTaskPreviewEmit {
  (e: 'close'): void;
}
