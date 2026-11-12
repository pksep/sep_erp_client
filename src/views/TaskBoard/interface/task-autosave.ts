import type {
  ITaskBoardTask,
  ITaskFormPayload
} from '@/stores/interface/task-board';

/** Независимый снимок формы использует строки дат и полностью определённые списки ролей. */
export interface ITaskSyncSnapshot
  extends Omit<
    ITaskBoardTask,
    'createdById' | 'order' | 'parentTaskId' | 'dueDate' | 'startDate'
  > {
  dueDate: string | null;
  startDate: string | null;
  controllerIds: string[];
  responsibleIds: string[];
  timeNormMinutes: number | null;
}

/** Частичное обновление API не добавляет отсутствующие в форме поля. */
export interface ITaskApiPayload
  extends Record<string, unknown>,
    Omit<
      Partial<ITaskFormPayload>,
      | 'controllerIds'
      | 'responsibleIds'
      | 'assigneeIds'
      | 'tags'
      | 'customAttributeValues'
    > {
  controllerIds?: number[];
  responsibleIds?: number[];
  assigneeIds?: number[];
  tagIds?: number[];
  customAttributeValues?: Record<string, unknown>;
}

/** Сохранение существующей задачи затрагивает только явно изменённые поля. */
export type ITaskFormPatch = Partial<ITaskFormPayload>;

/** Родитель дожидается записи перед навигацией или сменой открытой карточки. */
export interface ITaskModalHandle {
  flushChanges: () => Promise<boolean>;
}

export type TTaskSaveStatus = 'saved' | 'pending' | 'saving' | 'error';

/** Запоминает отправленные правки отдельно от следующего ввода в той же карточке. */
export interface ITaskAutosaveOperation {
  taskId: number;
  patchKey: string;
  promise: Promise<boolean>;
}

/** Последний локальный выбор и свежая серверная база для безопасного отката. */
export interface IPendingTaskField {
  value: unknown;
  confirmed: unknown;
}
