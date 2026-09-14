import type { ITaskFormPayload } from '@/stores/task-board';

/** Сохранение существующей задачи затрагивает только явно изменённые поля. */
export type ITaskFormPatch = Partial<ITaskFormPayload>;

/** Родитель дожидается записи перед навигацией или сменой открытой карточки. */
export interface ITaskModalHandle {
  flushChanges: () => Promise<boolean>;
}

export type TTaskSaveStatus = 'saved' | 'pending' | 'saving' | 'error';

/** Последний локальный выбор и свежая серверная база для безопасного отката. */
export interface IPendingTaskField {
  value: unknown;
  confirmed: unknown;
}
